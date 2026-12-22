import { ReactNode, useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Sliders,
  ClipboardList,
  Users,
  Ticket,
  ShieldCheck,
  LogOut,
  ExternalLink,
  Crown,
  FileText,
  Folder,
  Scissors,
  ChevronRight,
  Sparkles,
  BookOpen,
  Menu,
  X,
  Mail,
  Shield,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { authService } from '../../services/authService';

interface AdminLayoutProps {
  children: ReactNode;
}

export function AdminLayout({ children }: AdminLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, clearAuth } = useAuthStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const navItems: Array<{
    label: string;
    path: string;
    icon: React.ComponentType<{ className?: string }>;
    permission: string;
  }> = [
    { label: 'Overview', path: '/admin', icon: LayoutDashboard, permission: 'overview' },
    { label: 'Products', path: '/admin/products', icon: ShoppingBag, permission: 'products' },
    { label: 'Categories', path: '/admin/categories', icon: Folder, permission: 'categories' },
    { label: 'Fabrics Library', path: '/admin/fabrics', icon: Scissors, permission: 'fabrics' },
    {
      label: 'Customization Options',
      path: '/admin/customizations',
      icon: Sliders,
      permission: 'customizations',
    },
    { label: 'Orders', path: '/admin/orders', icon: ClipboardList, permission: 'orders' },
    { label: 'Customers', path: '/admin/customers', icon: Users, permission: 'customers' },
    { label: 'Email Center', path: '/admin/emails', icon: Mail, permission: 'emails' },
    { label: 'Roles & Access', path: '/admin/roles', icon: Shield, permission: 'roles' },
    { label: 'Coupons', path: '/admin/coupons', icon: Ticket, permission: 'coupons' },
    { label: 'Journal & Blogs', path: '/admin/blogs', icon: BookOpen, permission: 'blogs' },
    { label: 'Site Content (CMS)', path: '/admin/content', icon: FileText, permission: 'content' },
    { label: 'Audit Logs', path: '/admin/audit-logs', icon: ShieldCheck, permission: 'audit-logs' },
  ];

  const isSuperAdminOrAdmin = !user?.role || user.role === 'ADMIN' || user.role === 'SUPER_ADMIN';

  const visibleNavItems = navItems.filter((item) => {
    if (isSuperAdminOrAdmin) return true;
    const userPerms = new Set([...(user.permissions || []), ...(user.customPermissions || [])]);
    if (userPerms.size > 0) {
      return userPerms.has(item.permission as any);
    }
    return false;
  });

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch (_err) {
      // ignore
    }
    clearAuth();
    navigate('/login');
  };

  const currentNav = navItems.find((item) => item.path === location.pathname) || {
    label: 'Dashboard',
  };

  return (
    <div className="h-screen bg-slate-50/70 text-slate-800 flex font-sans antialiased overflow-hidden">
      {/* Mobile Backdrop */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-30 md:hidden transition-opacity"
          onClick={() => setIsMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-40 md:static md:z-20
          w-64 h-full max-h-screen bg-white border-r border-slate-200/80
          flex flex-col shrink-0 shadow-xs
          transition-transform duration-200 ease-in-out
          ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Admin Header / Brand Logo - Fixed Top */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-slate-950 shadow-xs">
              <Crown className="w-5 h-5 fill-slate-950" />
            </div>
            <div>
              <h1 className="font-serif font-bold text-sm tracking-wide text-slate-900">
                STITCHX <span className="text-amber-600 font-sans text-xs">PLUS</span>
              </h1>
              <span className="text-[10px] font-bold tracking-widest text-slate-400 uppercase block -mt-0.5">
                Sartorial Backoffice
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg md:hidden cursor-pointer"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Navigation Section */}
        <div className="flex-1 overflow-y-auto min-h-0 p-3 overscroll-contain">
          <div className="px-3 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
            Management Portal
          </div>
          <nav className="space-y-1 mt-1">
            {visibleNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-slate-900 text-white font-semibold shadow-xs'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon
                      className={`w-4 h-4 ${
                        isActive ? 'text-amber-400' : 'text-slate-400 group-hover:text-slate-600'
                      }`}
                    />
                    <span>{item.label}</span>
                  </div>
                  {isActive && <ChevronRight className="w-3.5 h-3.5 text-amber-400" />}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Sticky Bottom Footer: Live Storefront + User Info + Logout Button */}
        <div className="p-3 border-t border-slate-200/80 space-y-2 bg-slate-50/90 backdrop-blur-xs shrink-0 mt-auto sticky bottom-0 z-10 shadow-[0_-4px_12px_rgba(0,0,0,0.02)]">
          <Link
            to="/"
            target="_blank"
            className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-slate-600 hover:text-slate-900 hover:bg-white transition-all border border-transparent hover:border-slate-200/60 font-medium"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-3.5 h-3.5 text-amber-600" /> Live Storefront
            </span>
            <span className="text-[10px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded">
              v1.0
            </span>
          </Link>

          <div className="p-2.5 rounded-xl bg-white border border-slate-200/80 flex items-center justify-between shadow-2xs">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-700 font-bold flex items-center justify-center text-xs shrink-0">
                {user?.name?.charAt(0) || 'A'}
              </div>
              <div className="truncate">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {user?.name || 'Admin User'}
                </p>
                <p className="text-[10px] text-amber-600 font-semibold tracking-wider uppercase">
                  {user?.role || 'ADMIN'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
              title="Logout from Admin"
              aria-label="Logout from Admin"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-slate-50/70 h-full overflow-y-auto">
        {/* Top Header Bar */}
        <header className="h-16 border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10 shrink-0">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              className="p-2 -ml-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl md:hidden cursor-pointer transition-colors"
              aria-label="Open sidebar menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-2 bg-emerald-50 border border-emerald-200/80 px-3 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">
                System Operational
              </span>
            </div>
            <span className="hidden sm:inline text-slate-300">|</span>
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" /> Active View:{' '}
              <strong className="text-slate-900 font-medium truncate">{currentNav.label}</strong>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-xs text-slate-500 truncate max-w-[200px] sm:max-w-none">
              Logged in as <strong className="text-slate-900 font-semibold">{user?.email}</strong>
            </div>
          </div>
        </header>

        {/* Dynamic Page Content Container */}
        <div className="py-6 sm:py-8 px-4 sm:px-6 lg:px-8 3xl:px-12 max-w-7xl 2xl:max-w-[1600px] 3xl:max-w-[2000px] 4k:max-w-[2560px] w-full mx-auto space-y-8 flex-1">
          {children}
        </div>
      </main>
    </div>
  );
}
