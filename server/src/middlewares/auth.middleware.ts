import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken, JwtAccessPayload } from '../utils/auth.js';
import { AppError } from '../utils/appError.js';
import { UserRole } from '../models/user.model.js';

// Extend Express Request interface to include authenticated user payload
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: JwtAccessPayload;
    }
  }
}

/**
 * Authentication middleware: verifies Bearer JWT token in Authorization header
 */
export const authenticate = (req: Request, _res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('Authentication required. Missing Bearer token.', 401));
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
    next();
  } catch (_err) {
    return next(new AppError('Invalid or expired access token.', 401));
  }
};

/**
 * Optional authentication middleware: sets req.user if valid token provided, but proceeds if absent
 */
export const authenticateOptional = (req: Request, _res: Response, next: NextFunction): void => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.split(' ')[1];

  try {
    const payload = verifyAccessToken(token);
    req.user = payload;
  } catch (_err) {
    // Ignore invalid optional tokens
  }
  next();
};

/**
 * Role-based authorization middleware: authorizes specific UserRoles (e.g. CUSTOMER, ADMIN, STAFF)
 */
export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }

    const userRole = (req.user.role || '').toUpperCase();
    const upperAllowed = allowedRoles.map((r) => r.toUpperCase());

    // Super Admin or Admin always satisfies admin-level authorization
    if (upperAllowed.includes('ADMIN') && (userRole === 'ADMIN' || userRole === 'SUPER_ADMIN')) {
      return next();
    }

    if (!upperAllowed.includes(userRole)) {
      return next(
        new AppError(`Forbidden. Access requires one of: ${allowedRoles.join(', ')}`, 403),
      );
    }

    next();
  };
};

/**
 * Granular tab & resource permission middleware for dynamic RBAC
 */
export const requirePermission = (permission: string) => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    if (!req.user) {
      return next(new AppError('Authentication required.', 401));
    }

    const userRole = (req.user.role || '').toUpperCase();
    if (userRole === 'ADMIN' || userRole === 'SUPER_ADMIN') {
      return next();
    }

    try {
      const { UserModel } = await import('../models/user.model.js');
      const { RoleModel } = await import('../models/role.model.js');

      const user = await UserModel.findById(req.user.userId).exec();
      if (!user) {
        return next(new AppError('User not found.', 401));
      }

      const normalizedPermission = permission.toLowerCase().replace(/-/g, '_');
      const userPermissions = (user.customPermissions || []).map((p: string) =>
        p.toLowerCase().replace(/-/g, '_'),
      );

      if (userPermissions.includes(normalizedPermission)) {
        return next();
      }

      const roleSlug = (user.role || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9_]/g, '_');
      const roleDoc = await RoleModel.findOne({ slug: roleSlug }).exec();

      if (roleDoc) {
        const rolePermissions = (roleDoc.permissions || []).map((p: string) =>
          p.toLowerCase().replace(/-/g, '_'),
        );
        if (rolePermissions.includes(normalizedPermission)) {
          return next();
        }
      }

      // Default baseline permissions for standard STAFF role
      if (
        userRole === 'STAFF' &&
        ['orders', 'customers', 'emails'].includes(normalizedPermission)
      ) {
        return next();
      }

      return next(
        new AppError(
          `Forbidden: You do not have the required '${permission}' permission to perform this action.`,
          403,
        ),
      );
    } catch (err) {
      next(err);
    }
  };
};
