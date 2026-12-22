import { Router } from 'express';
import { CheckoutController } from '../controllers/checkout.controller.js';
import { validateRequest } from '../middlewares/validateRequest.js';
import { createPaymentSchema } from '../schemas/checkout.schema.js';
import { authenticateOptional } from '../middlewares/auth.middleware.js';
import { checkoutRateLimiter } from '../middlewares/rateLimiter.js';

const router = Router();
const controller = new CheckoutController();

router.post('/validate', checkoutRateLimiter, authenticateOptional, controller.validate);
router.post(
  '/create-payment',
  checkoutRateLimiter,
  authenticateOptional,
  validateRequest(createPaymentSchema),
  controller.createPayment,
);

export default router;
