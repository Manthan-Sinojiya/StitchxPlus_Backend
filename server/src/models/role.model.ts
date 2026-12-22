import { Schema, model, Document } from 'mongoose';
import { AdminPermission } from '@stitchx/shared';

export interface IRoleDocument extends Document {
  name: string;
  slug: string;
  description?: string;
  permissions: AdminPermission[];
  isSystem: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const ALL_ADMIN_PERMISSIONS: { key: AdminPermission; label: string; description: string }[] =
  [
    {
      key: 'overview',
      label: 'Dashboard Overview',
      description: 'View high-level analytics, revenue figures, and recent activity',
    },
    {
      key: 'products',
      label: 'Product Catalog',
      description: 'Create, edit, manage stock, and delete products and pricing',
    },
    {
      key: 'categories',
      label: 'Categories',
      description: 'Manage top-level departments, categories, and SEO metadata',
    },
    {
      key: 'fabrics',
      label: 'Fabrics & Swatches',
      description: 'Manage bespoke fabric materials, mills, compositions, and prices',
    },
    {
      key: 'customizations',
      label: 'Customization Options',
      description: 'Manage tailoring options (lapels, cuffs, buttons, vents, linings)',
    },
    {
      key: 'orders',
      label: 'Orders & Shipments',
      description: 'Manage customer orders, change statuses, tracking numbers, and view invoices',
    },
    {
      key: 'customers',
      label: 'Customer Management',
      description: 'View registered customers, profiles, and order histories',
    },
    {
      key: 'coupons',
      label: 'Coupons & Promotions',
      description: 'Create and manage discount codes, thresholds, and limits',
    },
    {
      key: 'blogs',
      label: 'Editorial & Blogs',
      description: 'Publish and manage editorial content, sartorial guides, and articles',
    },
    {
      key: 'content',
      label: 'Store Content & CMS',
      description: 'Control hero banners, custom homepage sections, and announcements',
    },
    {
      key: 'audit_logs',
      label: 'Audit Logs',
      description: 'Review security logs and administrative action histories',
    },
    {
      key: 'emails',
      label: 'Email Center',
      description: 'Compose and dispatch transactional announcements and direct customer emails',
    },
    {
      key: 'roles',
      label: 'Roles & Permissions',
      description: 'Configure custom roles, permission matrix, and staff access levels',
    },
  ];

const roleSchema = new Schema<IRoleDocument>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, trim: true },
    permissions: [{ type: String, required: true }],
    isSystem: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const RoleModel = model<IRoleDocument>('Role', roleSchema);

export async function seedDefaultRoles(): Promise<void> {
  const allPermissionKeys = ALL_ADMIN_PERMISSIONS.map((p) => p.key);

  const defaults = [
    {
      name: 'Super Admin',
      slug: 'admin',
      description:
        'Unrestricted full access across all store operations, financial data, and configurations.',
      permissions: allPermissionKeys,
      isSystem: true,
    },
    {
      name: 'Store Manager',
      slug: 'manager',
      description:
        'Operations management: products, categories, orders, customers, and promotions.',
      permissions: [
        'overview',
        'products',
        'categories',
        'fabrics',
        'customizations',
        'orders',
        'customers',
        'coupons',
        'emails',
      ],
      isSystem: false,
    },
    {
      name: 'Catalog & Content Editor',
      slug: 'content_editor',
      description:
        'Merchandising and editorial: categories, fabrics, customizations, blog articles, and homepage layout.',
      permissions: ['categories', 'fabrics', 'customizations', 'blogs', 'content'],
      isSystem: false,
    },
    {
      name: 'Customer Support Staff',
      slug: 'staff',
      description:
        'Order inquiries, status updates, customer communication, and support correspondence.',
      permissions: ['orders', 'customers', 'emails'],
      isSystem: false,
    },
  ];

  for (const def of defaults) {
    await RoleModel.findOneAndUpdate(
      { slug: def.slug },
      { $setOnInsert: def },
      { upsert: true, new: true },
    );
  }
}
