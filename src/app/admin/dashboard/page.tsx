import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import {
  ShoppingBag,
  Layers,
  TrendingUp,
  Users,
  Package,
  Tag,
  Image,
  Eye,
} from 'lucide-react';

async function getDashboardStats() {
  const [
    totalProducts,
    publishedProducts,
    totalPlatforms,
    totalCategories,
    totalPages,
    totalInspirationPosts,
    totalClicks,
    todayClicks,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.product.count({ where: { status: 'PUBLISHED' } }),
    prisma.platform.count(),
    prisma.category.count(),
    prisma.page.count(),
    prisma.inspirationPost.count(),
    prisma.affiliateClick.count(),
    prisma.affiliateClick.count({
      where: {
        clickedAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    }),
  ]);

  return {
    totalProducts,
    publishedProducts,
    totalPlatforms,
    totalCategories,
    totalPages,
    totalInspirationPosts,
    totalClicks,
    todayClicks,
  };
}

export default async function AdminDashboard() {
  const stats = await getDashboardStats();

  const statCards = [
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: Package,
      color: 'bg-blue-500',
      link: '/admin/products',
    },
    {
      title: 'Published Products',
      value: stats.publishedProducts,
      icon: ShoppingBag,
      color: 'bg-green-500',
      link: '/admin/products',
    },
    {
      title: 'Platforms',
      value: stats.totalPlatforms,
      icon: Tag,
      color: 'bg-purple-500',
      link: '/admin/platforms',
    },
    {
      title: 'Categories',
      value: stats.totalCategories,
      icon: Layers,
      color: 'bg-orange-500',
      link: '/admin/categories',
    },
    {
      title: 'CMS Pages',
      value: stats.totalPages,
      icon: Package,
      color: 'bg-pink-500',
      link: '/admin/pages',
    },
    {
      title: 'Pinterest Posts',
      value: stats.totalInspirationPosts,
      icon: Image,
      color: 'bg-red-500',
      link: '/admin/pinterest',
    },
    {
      title: 'Total Clicks',
      value: stats.totalClicks,
      icon: Eye,
      color: 'bg-indigo-500',
      link: '/admin/marketing/analytics',
    },
    {
      title: "Today's Clicks",
      value: stats.todayClicks,
      icon: TrendingUp,
      color: 'bg-teal-500',
      link: '/admin/marketing/analytics',
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              href={card.link}
              className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">
                    {card.title}
                  </p>
                  <p className="text-3xl font-bold text-gray-900">
                    {card.value}
                  </p>
                </div>
                <div className={`${card.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-4">
            <Link
              href="/admin/products/new"
              className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <ShoppingBag className="w-5 h-5 text-[#252525]" />
              <span className="font-medium text-gray-900">Add Product</span>
            </Link>
            <Link
              href="/admin/pages"
              className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Layers className="w-5 h-5 text-[#252525]" />
              <span className="font-medium text-gray-900">Manage Pages</span>
            </Link>
            <Link
              href="/admin/design/theme"
              className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <TrendingUp className="w-5 h-5 text-[#252525]" />
              <span className="font-medium text-gray-900">Customize Theme</span>
            </Link>
            <Link
              href="/admin/settings/general"
              className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <Users className="w-5 h-5 text-[#252525]" />
              <span className="font-medium text-gray-900">Settings</span>
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Platform Overview
          </h2>
          <div className="space-y-4">
            {['Amazon', 'Flipkart', 'Meesho', 'Myntra', 'Pinterest'].map(
              (platform) => (
                <div
                  key={platform}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <span className="font-medium text-gray-900">{platform}</span>
                  <span className="text-sm text-gray-600">Active</span>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
