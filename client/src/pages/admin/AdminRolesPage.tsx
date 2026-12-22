import { useState, useEffect } from 'react';
import { Shield, Plus, Edit2, Trash2, Lock, Key } from 'lucide-react';
import { Button, Input, Modal, useToast, Loader, Card } from '../../components/ui';
import { adminService } from '../../services/adminService';

interface RoleData {
  _id?: string;
  id?: string;
  name: string;
  slug: string;
  description?: string;
  permissions: string[];
  isSystem: boolean;
  createdAt?: string;
}

interface PermissionItem {
  key: string;
  label: string;
  description: string;
}

export function AdminRolesPage() {
  const [roles, setRoles] = useState<RoleData[]>([]);
  const [availablePermissions, setAvailablePermissions] = useState<PermissionItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State for Role Create / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleData | null>(null);
  const [roleName, setRoleName] = useState('');
  const [roleSlug, setRoleSlug] = useState('');
  const [roleDescription, setRoleDescription] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const fetchRoles = async () => {
    try {
      setLoading(true);
      const res = await adminService.getRoles();
      setRoles(res.roles || []);
      setAvailablePermissions(res.availablePermissions || []);
    } catch (_err) {
      toast('error', 'Error', 'Failed to fetch roles and permission registry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const openCreateModal = () => {
    setEditingRole(null);
    setRoleName('');
    setRoleSlug('');
    setRoleDescription('');
    setSelectedPermissions(['overview', 'orders']);
    setIsModalOpen(true);
  };

  const openEditModal = (role: RoleData) => {
    setEditingRole(role);
    setRoleName(role.name);
    setRoleSlug(role.slug);
    setRoleDescription(role.description || '');
    setSelectedPermissions(role.permissions || []);
    setIsModalOpen(true);
  };

  const handleNameChange = (val: string) => {
    setRoleName(val);
    if (!editingRole) {
      setRoleSlug(
        val
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, '_'),
      );
    }
  };

  const togglePermission = (permKey: string) => {
    if (editingRole?.slug === 'admin') {
      toast('warning', 'Notice', 'Super Admin must retain all permissions.');
      return;
    }

    if (selectedPermissions.includes(permKey)) {
      setSelectedPermissions(selectedPermissions.filter((k) => k !== permKey));
    } else {
      setSelectedPermissions([...selectedPermissions, permKey]);
    }
  };

  const handleSelectAll = () => {
    setSelectedPermissions(availablePermissions.map((p) => p.key));
  };

  const handleClearAll = () => {
    if (editingRole?.slug === 'admin') return;
    setSelectedPermissions([]);
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roleName.trim()) {
      toast('error', 'Name Required', 'Please provide a role name.');
      return;
    }

    if (!roleSlug.trim()) {
      toast('error', 'Slug Required', 'Please provide a role slug identifier.');
      return;
    }

    try {
      setSubmitting(true);
      if (editingRole) {
        await adminService.updateRole(editingRole._id || editingRole.id || '', {
          name: roleName.trim(),
          description: roleDescription.trim(),
          permissions: selectedPermissions,
        });
        toast('success', 'Role Updated', `Role '${roleName}' updated successfully.`);
      } else {
        await adminService.createRole({
          name: roleName.trim(),
          slug: roleSlug.trim(),
          description: roleDescription.trim(),
          permissions: selectedPermissions,
        });
        toast('success', 'Role Created', `New role '${roleName}' created successfully.`);
      }
      setIsModalOpen(false);
      fetchRoles();
    } catch (err: any) {
      toast('error', 'Save Failed', err.message || 'Failed to save role configuration.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRole = async (role: RoleData) => {
    if (role.isSystem) {
      toast('error', 'Protected', 'System roles cannot be deleted.');
      return;
    }

    if (
      !window.confirm(
        `Are you sure you want to delete the '${role.name}' role? Any users with this role will be reverted to Customer.`,
      )
    ) {
      return;
    }

    try {
      await adminService.deleteRole(role._id || role.id || '');
      toast('success', 'Role Deleted', `Role '${role.name}' has been deleted.`);
      fetchRoles();
    } catch (err: any) {
      toast('error', 'Delete Failed', err.message || 'Failed to delete role.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <Shield className="w-6 h-6 text-amber-600" />
            Roles & Permission Matrix
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Create custom staff roles, control granular tab accessibility, and enforce fine-grained
            access policies across the admin dashboard.
          </p>
        </div>

        <Button
          variant="gold"
          size="sm"
          onClick={openCreateModal}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Create Custom Role
        </Button>
      </div>

      {loading ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3">
          <Loader size="lg" />
          <span className="text-xs text-slate-500 font-semibold">
            Loading roles & permission matrix...
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {roles.map((role) => {
            const isSuperAdmin = role.slug === 'admin';
            const permCount = role.permissions?.length || 0;

            return (
              <Card
                key={role.slug}
                className="p-5 bg-white border border-slate-200/80 rounded-2xl shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-serif font-bold text-slate-900">
                          {role.name}
                        </h3>
                        {role.isSystem && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                            <Lock className="w-2.5 h-2.5" />
                            System
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                        slug: {role.slug}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(role)}
                        className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                        title="Edit Role & Permissions"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      {!role.isSystem && (
                        <button
                          onClick={() => handleDeleteRole(role)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Role"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 min-h-[32px] leading-relaxed">
                    {role.description || 'No description provided.'}
                  </p>

                  <div className="pt-2 border-t border-slate-100">
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                      <span className="font-semibold uppercase text-[10px] tracking-wider">
                        Access Scope
                      </span>
                      <span className="font-mono text-amber-700 font-bold">
                        {isSuperAdmin ? 'Full Access (All Tabs)' : `${permCount} Tabs Authorized`}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {(role.permissions || []).map((pKey) => {
                        const permObj = availablePermissions.find((p) => p.key === pKey);
                        return (
                          <span
                            key={pKey}
                            className="text-[10px] font-medium bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200/60"
                          >
                            {permObj?.label || pKey}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span className="text-[11px]">
                    Status: <strong className="text-emerald-700 font-semibold">Active</strong>
                  </span>
                  <Button variant="outline" size="sm" onClick={() => openEditModal(role)}>
                    Configure Permissions
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Role Create / Edit Modal with Permission Matrix */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingRole ? `Configure Role: ${editingRole.name}` : 'Create New Staff Role'}
        maxWidth="3xl"
      >
        <form
          onSubmit={handleSaveRole}
          className="space-y-6 text-xs text-slate-900 max-h-[80vh] overflow-y-auto pr-1"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Role Name *"
              placeholder="e.g. Master Tailoring Supervisor"
              value={roleName}
              onChange={(e) => handleNameChange(e.target.value)}
              required
            />

            <Input
              label="Slug Identifier *"
              placeholder="e.g. tailoring_supervisor"
              value={roleSlug}
              onChange={(e) => setRoleSlug(e.target.value)}
              disabled={!!editingRole}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Role Description
            </label>
            <textarea
              rows={2}
              value={roleDescription}
              onChange={(e) => setRoleDescription(e.target.value)}
              placeholder="Outline the responsibilities and scope of this role..."
              className="w-full text-xs p-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-amber-500 text-slate-800"
            />
          </div>

          {/* Granular Permission Checkbox Matrix */}
          <div className="space-y-3 pt-2 border-t border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                  <Key className="w-4 h-4 text-amber-600" />
                  Admin Navigation Tabs & Data Permissions
                </h4>
                <p className="text-[11px] text-slate-500">
                  Select which dashboard tabs this role is authorized to view, manage, and edit
                </p>
              </div>

              {editingRole?.slug !== 'admin' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="text-xs text-amber-700 hover:underline font-semibold"
                  >
                    Select All
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={handleClearAll}
                    className="text-xs text-slate-500 hover:underline"
                  >
                    Clear All
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {availablePermissions.map((perm) => {
                const isChecked = selectedPermissions.includes(perm.key);
                const isSuperAdminLocked = editingRole?.slug === 'admin';

                return (
                  <label
                    key={perm.key}
                    className={`p-3 rounded-xl border flex items-start gap-3 cursor-pointer transition-colors ${
                      isChecked
                        ? 'border-amber-500 bg-amber-50/40 text-slate-900'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                    } ${isSuperAdminLocked ? 'opacity-80 cursor-not-allowed' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      disabled={isSuperAdminLocked}
                      onChange={() => togglePermission(perm.key)}
                      className="mt-0.5 w-4 h-4 text-amber-600 rounded border-slate-300 focus:ring-amber-500"
                    />
                    <div>
                      <div className="font-semibold text-xs text-slate-900 flex items-center gap-1.5">
                        {perm.label}
                        <span className="text-[10px] font-mono text-slate-400">({perm.key})</span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                        {perm.description}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="gold" size="sm" isLoading={submitting}>
              {editingRole ? 'Save Changes' : 'Create Role'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
