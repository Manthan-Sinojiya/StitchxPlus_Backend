import { Router } from 'express';
import { authenticate, authorize, requirePermission } from '../middlewares/auth.middleware.js';
import { roleController } from '../controllers/role.controller.js';

const router = Router();

router.use(authenticate);
router.use(authorize('ADMIN', 'STAFF'));

// List all roles & permissions (accessible by staff/admin with 'roles' permission or admin)
router.get('/', requirePermission('roles'), roleController.getRoles);
router.post('/', requirePermission('roles'), roleController.createRole);
router.put('/:id', requirePermission('roles'), roleController.updateRole);
router.delete('/:id', requirePermission('roles'), roleController.deleteRole);

// Update specific user role & custom tab permissions
router.put('/users/:id/role', requirePermission('roles'), roleController.updateUserRole);

export default router;
