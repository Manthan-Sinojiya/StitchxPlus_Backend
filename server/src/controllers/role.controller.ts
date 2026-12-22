import { Request, Response, NextFunction } from 'express';
import { RoleModel, ALL_ADMIN_PERMISSIONS } from '../models/role.model.js';
import { UserModel } from '../models/user.model.js';
import { sendSuccess } from '../utils/response.js';
import { AppError } from '../utils/appError.js';

export class RoleController {
  /**
   * Get all roles and all possible admin permissions
   */
  public getRoles = async (_req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const roles = await RoleModel.find().sort({ createdAt: 1 }).lean();
      sendSuccess(res, { roles, availablePermissions: ALL_ADMIN_PERMISSIONS });
    } catch (error) {
      next(error);
    }
  };

  /**
   * Create a new custom role
   */
  public createRole = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { name, slug, description, permissions } = req.body;

      if (!name || !slug) {
        throw new AppError('Role name and slug are required', 400);
      }

      const normalizedSlug = slug
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9_]/g, '_');
      const existing = await RoleModel.findOne({ slug: normalizedSlug });
      if (existing) {
        throw new AppError(`A role with slug '${normalizedSlug}' already exists`, 400);
      }

      const role = await RoleModel.create({
        name,
        slug: normalizedSlug,
        description,
        permissions: Array.isArray(permissions) ? permissions : [],
        isSystem: false,
      });

      sendSuccess(res, role, 'Role created successfully', 201);
    } catch (error) {
      next(error);
    }
  };

  /**
   * Update an existing role
   */
  public updateRole = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const { name, description, permissions } = req.body;

      const role = await RoleModel.findById(id);
      if (!role) {
        throw new AppError('Role not found', 404);
      }

      if (name) role.name = name;
      if (description !== undefined) role.description = description;
      if (Array.isArray(permissions)) {
        // Super Admin must always retain all permissions
        if (role.slug === 'admin') {
          role.permissions = ALL_ADMIN_PERMISSIONS.map((p) => p.key);
        } else {
          role.permissions = permissions;
        }
      }

      await role.save();
      sendSuccess(res, role, 'Role updated successfully');
    } catch (error) {
      next(error);
    }
  };

  /**
   * Delete a custom role
   */
  public deleteRole = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { id } = req.params;
      const role = await RoleModel.findById(id);
      if (!role) {
        throw new AppError('Role not found', 404);
      }

      if (role.isSystem) {
        throw new AppError('System roles cannot be deleted', 400);
      }

      // Reassign any users with this role to 'STAFF' or 'CUSTOMER'
      await UserModel.updateMany({ role: role.slug }, { $set: { role: 'CUSTOMER' } });
      await RoleModel.findByIdAndDelete(id);

      sendSuccess(res, null, 'Role deleted successfully');
    } catch (error) {
      next(error);
    }
  };

  /**
   * Assign role and custom tab permissions to a user
   */
  public updateUserRole = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const { role, customPermissions } = req.body;

      const user = await UserModel.findById(id);
      if (!user) {
        throw new AppError('User not found', 404);
      }

      if (role) {
        user.role = role;
      }

      if (Array.isArray(customPermissions)) {
        user.customPermissions = customPermissions;
      }

      await user.save();
      sendSuccess(
        res,
        {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          role: user.role,
          customPermissions: user.customPermissions,
        },
        'User role and permissions updated successfully',
      );
    } catch (error) {
      next(error);
    }
  };
}

export const roleController = new RoleController();
