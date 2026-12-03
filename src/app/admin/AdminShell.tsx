'use client';

import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ShoppingBag,
  Layers,
  Tag,
  Image as ImageIcon,
  Palette,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AdminProviders } from './providers';

const navigation = [
  {
    name: 'Dashboard',
    href: '/admin/dashboard',
    icon: LayoutDashboard,
  },
  {
    name: 'Products',
    href: '/admin/products',
    icon: ShoppingBag,
    children: [
      { name: 'All Products', href: '/admin/products' },
      { name: 'Add Product', href: '/admin/products/new' },
      { name: 'Categories', href: '/admin/categories' },
      { name: 'Platforms', href: '/admin/platforms' },
    ],
  },
  {
    name: 'Pages',
    href: '/admin/pages',
    icon: Layers,
    children: [
      { name: 'All Pages', href: '/admin/pages' },
      { name: 'Homepage', href: '/admin/pages/home' },
      { name: 'Platform Pages', href: '/admin/pages/platforms' },
    ],
  },
  {
    name: 'Pinterest',
    href: '/admin/pinterest',
    icon: ImageIcon,
    children: [
      { name: 'Inspiration Feed', href: '/admin/pinterest' },
      { name: 'Collections', href: '/admin/pinterest/collections' },
      { name: 'Page Builder', href: '/admin/pages/pinterest' },
    ],
  },
  {
    name: 'Design',
    href: '/admin/design',
    icon: Palette,
    children: [
      { name: 'Theme Customizer', href: '/admin/design/theme' },
      { name: 'Header & Footer', href: '/admin/design/header-footer' },
      { name: 'Navigation', href: '/admin/design/navigation' },
      { name: 'Banners', href: '/admin/design/banners' },
      { name: 'Media Library', href: '/admin/design/media' },
    ],
  },
  {
    name: 'Marketing',
    href: '/admin/marketing',
    icon: Tag,
    children: [
      { name: 'SEO Manager', href: '/admin/marketing/seo' },
      { name: 'Affiliate Links', href: '/admin/marketing/affiliate' },
      { name: 'Analytics', href: '/admin/marketing/analytics' },
    ],
  },
  {
    name: 'Settings',
    href: '/admin/settings',
    icon: Settings,
    children: [
      { name: 'General Settings', href: '/admin/settings/general' },
      { name: 'Admin Users', href: '/admin/settings/users' },
      { name: 'Legal Pages', href: '/admin/settings/legal' },
    ],
  },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <AdminProviders>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </AdminProviders>
  );
}

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<Set<string>>(new Set());

  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (!isLoginPage && status === 'unauthenticated') {
      router.push('/admin/login');
    }
  }, [status, router, isLoginPage]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#252525]"></div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  const toggleMenu = (menuName: string) => {
    setExpandedMenus((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(menuName)) {
        newSet.delete(menuName);
      } else {
        newSet.add(menuName);
      }
      return newSet;
    });
  };

  const isActive = (href: string) => {
    if (href === pathname) return true;
    if (href !== '/admin/dashboard' && pathname.startsWith(href)) return true;
    return false;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-gradient-to-b from-[#1C1C1C] to-[#252525] text-white transform transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-white/10">
          <div>
            <h1 className="text-xl font-bold font-serif tracking-tight">Admin Panel</h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#C5A88D]">Marketplace CMS</p>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-white hover:text-gray-300"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-8rem)]">
          {navigation.map((item) => {
            const Icon = item.icon;
            const hasChildren = item.children && item.children.length > 0;
            const isExpanded = expandedMenus.has(item.name);

            return (
              <div key={item.name}>
                {hasChildren ? (
                  <button
                    onClick={() => toggleMenu(item.name)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors ${
                      isActive(item.href)
                        ? 'bg-[#C5A88D]/15 text-white border-l-2 border-[#C5A88D]'
                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-5 h-5 ${isActive(item.href) ? 'text-[#C5A88D]' : ''}`} />
                      <span className="font-medium">{item.name}</span>
                    </div>
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4" />
                    ) : (
                      <ChevronRight className="w-4 h-4" />
                    )}
                  </button>
                ) : (
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors border-l-2 border-transparent ${
                      isActive(item.href)
                        ? 'bg-[#C5A88D]/15 text-white border-[#C5A88D]'
                        : 'text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon className={`w-5 h-5 ${isActive(item.href) ? 'text-[#C5A88D]' : ''}`} />
                    <span className="font-medium">{item.name}</span>
                  </Link>
                )}

                {hasChildren && isExpanded && (
                  <div className="mt-1 ml-4 space-y-1">
                    {item.children!.map((child) => (
                      <Link
                        key={child.name}
                        href={child.href}
                        className={`block px-4 py-2 rounded-lg text-sm transition-colors ${
                          isActive(child.href)
                            ? 'bg-[#C5A88D]/10 text-white border-l-2 border-[#C5A88D]'
                            : 'text-gray-400 hover:bg-white/5 hover:text-white'
                        }`}
                        onClick={() => setSidebarOpen(false)}
                      >
                        {child.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10">
          <button
            onClick={() => signOut({ callbackUrl: '/admin/login' })}
            className="flex items-center gap-3 px-4 py-3 w-full rounded-lg text-gray-300 hover:bg-white/5 hover:text-white transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="lg:pl-64">
        {/* Top bar */}
        <header className="bg-white border-b border-gray-200 h-16 flex items-center justify-between px-6 sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-gray-600 hover:text-gray-900"
          >
            <Menu className="w-6 h-6" />
          </button>

          <div className="flex items-center gap-4 ml-auto">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">
                {session.user?.name}
              </p>
              <p className="text-xs text-gray-500 capitalize">
                {(session.user as { role?: string })?.role}
              </p>
            </div>
            <div className="w-10 h-10 bg-[#252525] rounded-full flex items-center justify-center text-white font-medium">
              {session.user?.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
