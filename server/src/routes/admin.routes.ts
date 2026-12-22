import { Router } from 'express';
import { authenticate, authorize, requirePermission } from '../middlewares/auth.middleware.js';
import { emailRateLimiter } from '../middlewares/rateLimiter.js';
import { adminController } from '../controllers/admin.controller.js';

const router = Router();

// Strict security: require valid JWT & ADMIN or STAFF role for all admin routes
router.use(authenticate);
router.use(authorize('ADMIN', 'STAFF'));

// Dashboard summary stats & analytics
router.get('/stats', adminController.getDashboardStats);
router.get('/analytics', adminController.getDashboardStats);

// Orders management
router.get('/orders', requirePermission('orders'), adminController.getOrders);
router.patch('/orders/:id/status', requirePermission('orders'), adminController.updateOrderStatus);
router.put('/orders/:id/status', requirePermission('orders'), adminController.updateOrderStatus);

// Customer management
router.get('/customers', requirePermission('customers'), adminController.getCustomers);
router.get('/customers/:id', requirePermission('customers'), adminController.getCustomerDetail);

// Categories management
router.get('/categories', requirePermission('categories'), adminController.getCategories);
router.post('/categories', requirePermission('categories'), adminController.createCategory);
router.put('/categories/:id', requirePermission('categories'), adminController.updateCategory);
router.patch('/categories/:id', requirePermission('categories'), adminController.updateCategory);
router.delete('/categories/:id', requirePermission('categories'), adminController.deleteCategory);

// Customization options management (mapped to both /customizations and /customization-options)
router.get(
  '/customizations',
  requirePermission('customizations'),
  adminController.getCustomizationGroups,
);
router.get(
  '/customization-options',
  requirePermission('customizations'),
  adminController.getCustomizationGroups,
);
router.post(
  '/customizations',
  requirePermission('customizations'),
  adminController.createCustomizationGroup,
);
router.post(
  '/customization-options',
  requirePermission('customizations'),
  adminController.createCustomizationGroup,
);
router.put(
  '/customizations/:id',
  requirePermission('customizations'),
  adminController.updateCustomizationGroup,
);
router.put(
  '/customization-options/:id',
  requirePermission('customizations'),
  adminController.updateCustomizationGroup,
);
router.patch(
  '/customizations/:id',
  requirePermission('customizations'),
  adminController.updateCustomizationGroup,
);
router.patch(
  '/customization-options/:id',
  requirePermission('customizations'),
  adminController.updateCustomizationGroup,
);
router.delete(
  '/customizations/:id',
  requirePermission('customizations'),
  adminController.deleteCustomizationGroup,
);
router.delete(
  '/customization-options/:id',
  requirePermission('customizations'),
  adminController.deleteCustomizationGroup,
);

// Coupon management
router.get('/coupons', requirePermission('coupons'), adminController.getCoupons);
router.post('/coupons', requirePermission('coupons'), adminController.createCoupon);
router.put('/coupons/:id', requirePermission('coupons'), adminController.updateCoupon);
router.patch('/coupons/:id', requirePermission('coupons'), adminController.updateCoupon);
router.delete('/coupons/:id', requirePermission('coupons'), adminController.deleteCoupon);

// Product management
router.get('/products', requirePermission('products'), adminController.getProducts);
router.post('/products', requirePermission('products'), adminController.createProduct);
router.put('/products/:id', requirePermission('products'), adminController.updateProduct);
router.patch('/products/:id', requirePermission('products'), adminController.updateProduct);
router.delete('/products/:id', requirePermission('products'), adminController.deleteProduct);

// Audit log view
router.get('/audit-logs', requirePermission('audit-logs'), adminController.getAuditLogs);

// Reviews management
router.get('/reviews', requirePermission('reviews'), adminController.getReviews);

// Fabric management
router.get('/fabrics', requirePermission('fabrics'), adminController.getFabrics);
router.post('/fabrics', requirePermission('fabrics'), adminController.createFabric);
router.put('/fabrics/:id', requirePermission('fabrics'), adminController.updateFabric);
router.patch('/fabrics/:id', requirePermission('fabrics'), adminController.updateFabric);
router.delete('/fabrics/:id', requirePermission('fabrics'), adminController.deleteFabric);

// Cloudinary image upload signature & deletion
router.get('/cloudinary-signature', adminController.getUploadSignature);
router.post('/cloudinary-delete', adminController.deleteCloudinaryAsset);

// Email Center
router.post(
  '/emails/send',
  emailRateLimiter,
  requirePermission('emails'),
  adminController.sendCustomEmail,
);
router.get('/emails/logs', requirePermission('emails'), adminController.getEmailLogs);

// User Role & Permissions Management
router.put('/users/:id/role', requirePermission('roles'), async (req, res, next) => {
  const { roleController } = await import('../controllers/role.controller.js');
  return roleController.updateUserRole(req, res, next);
});

export default router;
