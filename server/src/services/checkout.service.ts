import { CartService } from './cart.service.js';
import { IPaymentService } from './payment/payment.interface.js';
import { StripePaymentService } from './payment/stripePayment.service.js';
import { ProductModel } from '../models/product.model.js';
import { OrderModel } from '../models/order.model.js';
import { AppError } from '../utils/appError.js';
import { CheckoutValidateResult, CreatePaymentInput, CreatePaymentResult } from '@stitchx/shared';

export class CheckoutService {
  private cartService: CartService;
  private paymentService: IPaymentService;

  constructor(paymentService?: IPaymentService) {
    this.cartService = new CartService();
    this.paymentService = paymentService || new StripePaymentService();
  }

  /**
   * Re-verifies product availability and recalculates the authoritative total before payment
   */
  async validateCheckout(
    userId?: string,
    sessionId?: string,
    shippingState?: string,
  ): Promise<CheckoutValidateResult> {
    const cart = await this.cartService.getCart(userId, sessionId);

    if (!cart || !cart.items || cart.items.length === 0) {
      throw new AppError('Shopping cart is empty', 400);
    }

    const unavailableItems: string[] = [];
    const validatedItems = [];

    for (const item of cart.items) {
      const productId =
        typeof item.productId === 'object'
          ? (item.productId as any)?._id || (item.productId as any)?.id
          : item.productId;
      const product = await ProductModel.findById(productId).exec();
      if (!product || !product.inStock) {
        unavailableItems.push(item.product?.name || item.productId);
      } else {
        const gstRate = typeof product.gstRate === 'number' ? product.gstRate : 18;
        const isGstIncluded = product.isGstIncluded !== false;
        const hsnCode = product.hsnCode || '6203';
        const itemTaxable =
          item.taxableAmount ??
          (isGstIncluded
            ? Math.round((item.totalPrice / (1 + gstRate / 100)) * 100) / 100
            : item.totalPrice);
        const itemGst = item.gstAmount ?? Math.round((item.totalPrice - itemTaxable) * 100) / 100;

        validatedItems.push({
          productId: product._id.toString(),
          product: {
            id: product._id.toString(),
            name: product.name,
            slug: product.slug,
            sku: product.sku,
            basePrice: product.basePrice,
            image: product.images && product.images.length > 0 ? product.images[0] : undefined,
            gstRate,
            hsnCode,
            isGstIncluded,
          },
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.totalPrice,
          taxableAmount: itemTaxable,
          gstAmount: itemGst,
          selectedColor: item.selectedColor,
          selectedSize: item.selectedSize,
          customization: item.customization,
          measurementProfile: item.measurementProfile,
        });
      }
    }

    const isValid = unavailableItems.length === 0;
    const totalTaxable =
      cart.taxableAmount ?? validatedItems.reduce((sum, it) => sum + (it.taxableAmount || 0), 0);
    const totalGst =
      cart.totalGstAmount ?? validatedItems.reduce((sum, it) => sum + (it.gstAmount || 0), 0);

    // Determine CGST + SGST vs IGST
    const normalizedState = (shippingState || '').trim().toUpperCase();
    const isInterState = normalizedState.length > 0 && !['GUJARAT', 'GJ'].includes(normalizedState);
    const taxType: 'INTRA_STATE' | 'INTER_STATE' = isInterState ? 'INTER_STATE' : 'INTRA_STATE';
    const cgstAmount = taxType === 'INTRA_STATE' ? Math.round((totalGst / 2) * 100) / 100 : 0;
    const sgstAmount =
      taxType === 'INTRA_STATE' ? Math.round((totalGst - cgstAmount) * 100) / 100 : 0;
    const igstAmount = taxType === 'INTER_STATE' ? totalGst : 0;

    return {
      isValid,
      subtotal: cart.subtotal,
      discount: cart.discount,
      shipping: cart.shipping,
      taxableAmount: Math.round(totalTaxable * 100) / 100,
      totalGstAmount: Math.round(totalGst * 100) / 100,
      taxType,
      cgstAmount,
      sgstAmount,
      igstAmount,
      totalAmount: cart.total,
      itemCount: cart.items.reduce((acc: number, item: any) => acc + item.quantity, 0),
      items: validatedItems,
      couponCode: cart.couponCode,
      unavailableItems: isValid ? undefined : unavailableItems,
    };
  }

  /**
   * Re-verifies price & availability, creates payment intent with payment service, and prepares pending order
   */
  async createPayment(
    userId?: string,
    sessionId?: string,
    input?: CreatePaymentInput,
  ): Promise<CreatePaymentResult> {
    if (!input || !input.shippingAddress || !input.billingAddress) {
      throw new AppError('Shipping and billing addresses are required', 400);
    }

    // 1. Re-validate cart and authoritative pricing
    const validation = await this.validateCheckout(userId, sessionId, input.shippingAddress.state);
    if (!validation.isValid) {
      throw new AppError(
        `Checkout validation failed: unavailable items (${validation.unavailableItems?.join(', ')})`,
        400,
      );
    }

    // 2. Generate unique order number and invoice number
    const timestamp = Date.now().toString(36).toUpperCase();
    const randomHex = Math.random().toString(36).substring(2, 6).toUpperCase();
    const orderNumber = `STX-${timestamp}-${randomHex}`;
    const invoiceNumber = `INV-${new Date().getFullYear()}-${timestamp}`;

    // 3. Create payment intent via payment provider
    const amountInCents = Math.round(validation.totalAmount * 100);
    const paymentIntent = await this.paymentService.createPaymentIntent({
      amount: amountInCents,
      currency: 'usd',
      orderNumber,
      customerEmail: input.shippingAddress.email,
      metadata: {
        orderNumber,
        userId: userId || '',
        sessionId: sessionId || '',
      },
    });

    // 4. Create pending order document holding item snapshots and tax info
    await OrderModel.create({
      userId: userId ? (userId as any) : undefined,
      sessionId: sessionId || undefined,
      orderNumber,
      invoiceNumber,
      invoiceDate: new Date(),
      items: validation.items,
      shippingAddress: input.shippingAddress,
      billingAddress: input.billingAddress,
      shippingMethod: input.shippingMethod || 'Standard Express (3-5 Days)',
      subtotal: validation.subtotal,
      discount: validation.discount,
      shipping: validation.shipping,
      taxableAmount: validation.taxableAmount || 0,
      totalGstAmount: validation.totalGstAmount || 0,
      taxType: validation.taxType || 'INTRA_STATE',
      cgstAmount: validation.cgstAmount || 0,
      sgstAmount: validation.sgstAmount || 0,
      igstAmount: validation.igstAmount || 0,
      customerGstin: input.customerGstin,
      totalAmount: validation.totalAmount,
      status: 'pending',
      paymentStatus: 'pending',
      paymentMethod: 'Stripe',
      paymentIntentId: paymentIntent.paymentIntentId,
      processedWebhookEvents: [],
    });

    return {
      orderNumber,
      clientSecret: paymentIntent.clientSecret,
      paymentIntentId: paymentIntent.paymentIntentId,
      amount: paymentIntent.amount,
      currency: paymentIntent.currency,
      totalAmount: validation.totalAmount,
    };
  }
}
