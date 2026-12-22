import { OrderModel } from '../models/order.model.js';
import { AppError } from '../utils/appError.js';
import { Types } from 'mongoose';
import { env } from '../config/env.js';

export interface InvoiceData {
  company: {
    name: string;
    brand: string;
    tagline: string;
    street: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    phone: string;
    email: string;
    website: string;
    gstin: string;
    pan: string;
  };
  invoice: {
    invoiceNumber: string;
    invoiceDate: string;
    orderNumber: string;
    orderDate: string;
    paymentStatus: string;
    paymentMethod: string;
    paymentTransactionId?: string;
  };
  customer: {
    name: string;
    billingAddress: any;
    shippingAddress: any;
    gstin?: string;
    email: string;
    phone: string;
  };
  taxType: 'INTRA_STATE' | 'INTER_STATE';
  items: Array<{
    itemNumber: number;
    name: string;
    details?: string;
    hsnCode: string;
    quantity: number;
    unitPrice: number;
    taxableAmount: number;
    gstRate: number;
    cgstAmount: number;
    sgstAmount: number;
    igstAmount: number;
    totalAmount: number;
  }>;
  summary: {
    subtotal: number;
    taxableAmount: number;
    cgstAmount: number;
    sgstAmount: number;
    igstAmount: number;
    totalGstAmount: number;
    shipping: number;
    discount: number;
    grandTotal: number;
    currency: string;
  };
}

export class InvoiceService {
  /**
   * Generates or retrieves standardized tax invoice data for an order
   */
  async getInvoiceByOrderId(
    orderIdOrNumber: string,
    userId?: string,
    isAdmin: boolean = false,
    sessionId?: string,
  ): Promise<InvoiceData> {
    const isObjectId = Types.ObjectId.isValid(orderIdOrNumber);
    const order = await OrderModel.findOne({
      $or: [
        ...(isObjectId ? [{ _id: orderIdOrNumber }] : []),
        { orderNumber: orderIdOrNumber },
        { invoiceNumber: orderIdOrNumber },
      ],
    }).exec();

    if (!order) {
      throw new AppError('Order not found for invoice generation', 404);
    }

    // Permission check: admin can access all, customers can only access their own
    if (!isAdmin) {
      if (order.userId) {
        if (!userId) {
          throw new AppError('Authentication required to access this invoice', 401);
        }
        if (order.userId.toString() !== userId) {
          throw new AppError('Forbidden: Access denied to this invoice', 403);
        }
      } else if (order.sessionId && sessionId && order.sessionId !== sessionId) {
        throw new AppError('Forbidden: Access denied to this guest invoice', 403);
      }
    }

    // Ensure invoice number and date exist
    if (!order.invoiceNumber) {
      order.invoiceNumber = `INV-${new Date().getFullYear()}-${order.orderNumber.replace(/[^A-Z0-9]/gi, '').slice(-8)}`;
      order.invoiceDate = order.createdAt || new Date();
      await order.save();
    }

    const companyDetails = {
      name: process.env.COMPANY_NAME || env.COMPANY_NAME || 'Stitchx Plus LLC',
      brand: process.env.COMPANY_BRAND || 'STITCHX BESPOKE',
      tagline: process.env.COMPANY_TAGLINE || 'Precision Tailoring & Bespoke Craftsmanship',
      street: process.env.COMPANY_STREET || '104 Elegance Tower, Fashion Avenue',
      city: process.env.COMPANY_CITY || 'Surat',
      state: process.env.COMPANY_STATE || 'Gujarat',
      pincode: process.env.COMPANY_PINCODE || '395007',
      country: process.env.COMPANY_COUNTRY || 'India',
      phone: process.env.COMPANY_PHONE || env.COMPANY_PHONE || '+91 98765 43210',
      email: process.env.COMPANY_EMAIL || env.COMPANY_EMAIL || 'billing@stitchxplus.com',
      website: process.env.COMPANY_WEBSITE || 'www.stitchxplus.com',
      gstin: process.env.COMPANY_GSTIN || env.COMPANY_GSTIN || '24AAACS1234F1Z5',
      pan: process.env.COMPANY_PAN || env.COMPANY_PAN || 'AAACS1234F',
    };

    const shippingState = (order.shippingAddress?.state || '').trim().toUpperCase();
    const isInterState = shippingState.length > 0 && !['GUJARAT', 'GJ'].includes(shippingState);
    const taxType: 'INTRA_STATE' | 'INTER_STATE' =
      order.taxType || (isInterState ? 'INTER_STATE' : 'INTRA_STATE');

    const formattedItems = (order.items || []).map((item, index) => {
      const gstRate = (item.product as any)?.gstRate ?? 18;
      const hsnCode = (item.product as any)?.hsnCode || '6203';
      const isIncluded = (item.product as any)?.isGstIncluded !== false;

      let taxable = item.taxableAmount;
      let gst = item.gstAmount;

      if (!taxable || taxable === 0) {
        if (isIncluded) {
          taxable = Math.round((item.totalPrice / (1 + gstRate / 100)) * 100) / 100;
          gst = Math.round((item.totalPrice - taxable) * 100) / 100;
        } else {
          taxable = item.totalPrice;
          gst = Math.round(taxable * (gstRate / 100) * 100) / 100;
        }
      }

      const cgst = taxType === 'INTRA_STATE' ? Math.round(((gst || 0) / 2) * 100) / 100 : 0;
      const sgst = taxType === 'INTRA_STATE' ? Math.round(((gst || 0) - cgst) * 100) / 100 : 0;
      const igst = taxType === 'INTER_STATE' ? gst || 0 : 0;

      const detailsParts: string[] = [];
      if (item.selectedSize) detailsParts.push(`Size: ${item.selectedSize}`);
      if (item.selectedColor?.name) detailsParts.push(`Color: ${item.selectedColor.name}`);
      if (item.customization && Object.keys(item.customization).length > 0)
        detailsParts.push('Custom Tailored');

      return {
        itemNumber: index + 1,
        name: item.product.name,
        details: detailsParts.join(' | '),
        hsnCode,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        taxableAmount: taxable,
        gstRate,
        cgstAmount: cgst,
        sgstAmount: sgst,
        igstAmount: igst,
        totalAmount: item.totalPrice,
      };
    });

    const subtotal = order.subtotal || formattedItems.reduce((acc, it) => acc + it.totalAmount, 0);
    const taxableAmount =
      order.taxableAmount || formattedItems.reduce((acc, it) => acc + it.taxableAmount, 0);
    const totalGstAmount =
      order.totalGstAmount ||
      formattedItems.reduce((acc, it) => acc + (it.cgstAmount + it.sgstAmount + it.igstAmount), 0);
    const cgstAmount = taxType === 'INTRA_STATE' ? Math.round((totalGstAmount / 2) * 100) / 100 : 0;
    const sgstAmount =
      taxType === 'INTRA_STATE' ? Math.round((totalGstAmount - cgstAmount) * 100) / 100 : 0;
    const igstAmount = taxType === 'INTER_STATE' ? totalGstAmount : 0;

    return {
      company: companyDetails,
      invoice: {
        invoiceNumber: order.invoiceNumber,
        invoiceDate: (order.invoiceDate || order.createdAt).toISOString(),
        orderNumber: order.orderNumber,
        orderDate: order.createdAt.toISOString(),
        paymentStatus: order.paymentStatus || 'paid',
        paymentMethod: order.paymentMethod || 'Online Payment',
        paymentTransactionId: order.paymentIntentId,
      },
      customer: {
        name: `${order.billingAddress.firstName} ${order.billingAddress.lastName}`.trim(),
        billingAddress: order.billingAddress,
        shippingAddress: order.shippingAddress,
        gstin: order.customerGstin,
        email: order.billingAddress.email || order.shippingAddress.email,
        phone: order.billingAddress.phone || order.shippingAddress.phone,
      },
      taxType,
      items: formattedItems,
      summary: {
        subtotal: Math.round(subtotal * 100) / 100,
        taxableAmount: Math.round(taxableAmount * 100) / 100,
        cgstAmount,
        sgstAmount,
        igstAmount,
        totalGstAmount: Math.round(totalGstAmount * 100) / 100,
        shipping: order.shipping || 0,
        discount: order.discount || 0,
        grandTotal: order.totalAmount,
        currency: 'INR',
      },
    };
  }
}

export const invoiceService = new InvoiceService();
