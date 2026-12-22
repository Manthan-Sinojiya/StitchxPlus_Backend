import { Router } from 'express';
import { BlogController } from '../controllers/blog.controller.js';
import { authenticate, authorize, requirePermission } from '../middlewares/auth.middleware.js';

const router = Router();

// Public routes
router.get('/', BlogController.getBlogs);
router.get('/:slug', BlogController.getBlogBySlug);

// Protected Admin / Staff routes
router.post(
  '/',
  authenticate,
  authorize('ADMIN', 'STAFF'),
  requirePermission('blogs'),
  BlogController.createBlog,
);
router.put(
  '/:id',
  authenticate,
  authorize('ADMIN', 'STAFF'),
  requirePermission('blogs'),
  BlogController.updateBlog,
);
router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN', 'STAFF'),
  requirePermission('blogs'),
  BlogController.deleteBlog,
);

export default router;
