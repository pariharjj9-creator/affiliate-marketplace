import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Create Roles
  const superAdminRole = await prisma.role.upsert({
    where: { name: 'Super Admin' },
    update: {},
    create: {
      name: 'Super Admin',
      description: 'Full access to all features',
    },
  });

  const contentManagerRole = await prisma.role.upsert({
    where: { name: 'Content Manager' },
    update: {},
    create: {
      name: 'Content Manager',
      description: 'Manage products, pages, and content',
    },
  });

  const productManagerRole = await prisma.role.upsert({
    where: { name: 'Product Manager' },
    update: {},
    create: {
      name: 'Product Manager',
      description: 'Manage products and categories',
    },
  });

  console.log('✅ Roles created');

  // Create Permissions
  const permissions = [
    { name: 'manage_all', resource: 'all', action: 'manage' },
    { name: 'view_dashboard', resource: 'dashboard', action: 'view' },
    { name: 'manage_products', resource: 'products', action: 'manage' },
    { name: 'manage_categories', resource: 'categories', action: 'manage' },
    { name: 'manage_platforms', resource: 'platforms', action: 'manage' },
    { name: 'manage_pages', resource: 'pages', action: 'manage' },
    { name: 'manage_theme', resource: 'theme', action: 'manage' },
    { name: 'manage_settings', resource: 'settings', action: 'manage' },
    { name: 'manage_users', resource: 'users', action: 'manage' },
  ];

  for (const perm of permissions) {
    await prisma.permission.upsert({
      where: { name: perm.name },
      update: {},
      create: perm,
    });
  }

  console.log('✅ Permissions created');

  // Assign permissions to Super Admin
  const allPermissions = await prisma.permission.findMany();
  await prisma.role.update({
    where: { id: superAdminRole.id },
    data: {
      permissions: {
        connect: allPermissions.map(p => ({ id: p.id })),
      },
    },
  });

  // Create Admin User — refuse default credentials in production
  const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'admin123';
  if (process.env.NODE_ENV === 'production' && adminPassword === 'admin123') {
    throw new Error('Refusing to seed default admin credentials in production. Set ADMIN_SEED_PASSWORD.');
  }
  const hashedPassword = await bcrypt.hash(adminPassword, 10);
  const adminUser = await prisma.adminUser.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: hashedPassword,
      name: 'Super Admin',
      roleId: superAdminRole.id,
      isActive: true,
    },
  });

  console.log('✅ Admin user created (email: admin@example.com)');

  // Create Platforms
  const platforms = [
    {
      name: 'Amazon',
      slug: 'amazon',
      description: 'Shop millions of products on Amazon',
      displayOrder: 1,
    },
    {
      name: 'Flipkart',
      slug: 'flipkart',
      description: 'Online shopping site for electronics, fashion, and more',
      displayOrder: 2,
    },
    {
      name: 'Meesho',
      slug: 'meesho',
      description: 'Resell products and start your business',
      displayOrder: 3,
    },
    {
      name: 'Myntra',
      slug: 'myntra',
      description: 'Fashion and lifestyle destination',
      displayOrder: 4,
    },
    {
      name: 'Pinterest',
      slug: 'pinterest',
      description: 'Visual inspiration and product discovery',
      displayOrder: 5,
    },
  ];

  for (const platform of platforms) {
    await prisma.platform.upsert({
      where: { slug: platform.slug },
      update: {},
      create: platform,
    });
  }

  console.log('✅ Platforms created');

  // Create Categories and Subcategories
  const categoryData = [
    {
      name: "Men's Fashion",
      slug: 'mens-fashion',
      description: "Trendy clothing for men",
      subcategories: [
        'T-Shirts', 'Shirts', 'Oversized T-Shirts', 'Polo T-Shirts', 'Jeans',
        'Trousers', 'Cargo Pants', 'Shorts', 'Jackets', 'Hoodies',
        'Sweatshirts', 'Ethnic Wear', 'Formal Wear', 'Sportswear', 'Innerwear'
      ],
    },
    {
      name: "Women's Fashion",
      slug: 'womens-fashion',
      description: "Stylish clothing for women",
      subcategories: [
        'Tops', 'T-Shirts', 'Dresses', 'Jeans', 'Trousers', 'Sarees',
        'Kurtis', 'Kurta Sets', 'Co-ord Sets', 'Ethnic Wear', 'Western Wear',
        'Jackets', 'Party Wear', 'Activewear'
      ],
    },
    {
      name: "Kids' Fashion",
      slug: 'kids-fashion',
      description: "Clothing for kids",
      subcategories: [
        'Boys Clothing', 'Girls Clothing', 'Baby Clothing', 'Kids Footwear', 'Kids Accessories'
      ],
    },
    {
      name: 'Footwear',
      slug: 'footwear',
      description: 'Shoes and footwear for all',
      subcategories: [
        'Sneakers', 'Casual Shoes', 'Sports Shoes', 'Formal Shoes', 'Sandals',
        'Slippers', 'Heels', 'Boots'
      ],
    },
    {
      name: 'Electronics',
      slug: 'electronics',
      description: 'Latest electronic gadgets',
      subcategories: [
        'Smartphones', 'Laptops', 'Tablets', 'Headphones', 'Earbuds',
        'Smartwatches', 'Speakers', 'Cameras', 'Gaming Accessories',
        'Mobile Accessories', 'Computer Accessories'
      ],
    },
    {
      name: 'Beauty and Personal Care',
      slug: 'beauty-personal-care',
      description: 'Beauty and grooming products',
      subcategories: [
        'Skincare', 'Haircare', 'Makeup', 'Fragrances', 'Grooming', 'Personal Care'
      ],
    },
    {
      name: 'Accessories',
      slug: 'accessories',
      description: 'Fashion and lifestyle accessories',
      subcategories: [
        'Watches', 'Sunglasses', 'Handbags', 'Backpacks', 'Wallets',
        'Belts', 'Caps', 'Jewellery'
      ],
    },
    {
      name: 'Home and Kitchen',
      slug: 'home-kitchen',
      description: 'Home decor and kitchen essentials',
      subcategories: [
        'Home Decor', 'Bedroom Decor', 'Furniture', 'Lighting',
        'Kitchen Appliances', 'Kitchen Accessories', 'Storage and Organization', 'Bedding'
      ],
    },
    {
      name: 'Sports and Fitness',
      slug: 'sports-fitness',
      description: 'Sports and fitness equipment',
      subcategories: [],
    },
    {
      name: 'Books and Stationery',
      slug: 'books-stationery',
      description: 'Books and stationery items',
      subcategories: [],
    },
    {
      name: 'Travel Accessories',
      slug: 'travel-accessories',
      description: 'Travel essentials',
      subcategories: [],
    },
    {
      name: 'Gifts',
      slug: 'gifts',
      description: 'Gifts for every occasion',
      subcategories: [],
    },
    {
      name: 'Lifestyle',
      slug: 'lifestyle',
      description: 'Lifestyle products',
      subcategories: [],
    },
    {
      name: 'Office Essentials',
      slug: 'office-essentials',
      description: 'Office and work from home essentials',
      subcategories: [],
    },
  ];

  const createdCategories: Record<string, string> = {};

  for (const cat of categoryData) {
    const category = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        displayOrder: Object.keys(createdCategories).length + 1,
      },
    });
    createdCategories[cat.slug] = category.id;

    // Create subcategories
    for (const sub of cat.subcategories) {
      const subSlug = `${cat.slug}-${sub.toLowerCase().replace(/\s+/g, '-')}`;
      await prisma.category.upsert({
        where: { slug: subSlug },
        update: {},
        create: {
          name: sub,
          slug: subSlug,
          parentId: category.id,
          displayOrder: cat.subcategories.indexOf(sub) + 1,
        },
      });
    }
  }

  console.log('✅ Categories and subcategories created');

  // Assign categories to platforms
  const amazon = await prisma.platform.findUnique({ where: { slug: 'amazon' } });
  const flipkart = await prisma.platform.findUnique({ where: { slug: 'flipkart' } });
  const meesho = await prisma.platform.findUnique({ where: { slug: 'meesho' } });
  const myntra = await prisma.platform.findUnique({ where: { slug: 'myntra' } });
  const pinterest = await prisma.platform.findUnique({ where: { slug: 'pinterest' } });

  const amazonCategories = ['electronics', 'mens-fashion', 'womens-fashion', 'home-kitchen', 'beauty-personal-care', 'accessories', 'books-stationery', 'sports-fitness'];
  const flipkartCategories = ['electronics', 'mens-fashion', 'womens-fashion', 'footwear', 'home-kitchen', 'accessories', 'beauty-personal-care'];
  const meeshoCategories = ['womens-fashion', 'mens-fashion', 'kids-fashion', 'accessories', 'home-kitchen', 'beauty-personal-care'];
  const myntraCategories = ['mens-fashion', 'womens-fashion', 'kids-fashion', 'footwear', 'beauty-personal-care', 'accessories'];
  const pinterestCategories = ['mens-fashion', 'womens-fashion', 'home-kitchen', 'lifestyle', 'accessories'];

  async function assignPlatformCategories(platform: any, categorySlugs: string[]) {
    for (const slug of categorySlugs) {
      const category = await prisma.category.findUnique({ where: { slug } });
      if (category && platform) {
        await prisma.platformCategory.upsert({
          where: {
            platformId_categoryId: {
              platformId: platform.id,
              categoryId: category.id,
            },
          },
          update: {},
          create: {
            platformId: platform.id,
            categoryId: category.id,
          },
        });
      }
    }
  }

  await assignPlatformCategories(amazon, amazonCategories);
  await assignPlatformCategories(flipkart, flipkartCategories);
  await assignPlatformCategories(meesho, meeshoCategories);
  await assignPlatformCategories(myntra, myntraCategories);
  await assignPlatformCategories(pinterest, pinterestCategories);

  console.log('✅ Platform categories assigned');

  // Create Theme Settings with presets
  const themePresets = [
    {
      name: 'Forest Luxury',
      isDefault: true,
      isActive: true,
      primaryColor: '#233D35',
      secondaryColor: '#E8D5CF',
      accentColor: '#C5A46D',
      backgroundColor: '#F8F5F0',
      cardBackground: '#FFFFFF',
      textColor: '#252525',
      headingColor: '#252525',
      headerBackground: '#FFFFFF',
      footerBackground: '#233D35',
    },
    {
      name: 'Soft Aesthetic',
      isDefault: false,
      isActive: false,
      primaryColor: '#E8D5CF',
      secondaryColor: '#F8F5F0',
      accentColor: '#C5A46D',
      backgroundColor: '#FFF5F5',
      cardBackground: '#FFFFFF',
      textColor: '#252525',
      headingColor: '#252525',
      headerBackground: '#FFFFFF',
      footerBackground: '#E8D5CF',
    },
    {
      name: 'Modern Lavender',
      isDefault: false,
      isActive: false,
      primaryColor: '#6B5B95',
      secondaryColor: '#E8D5CF',
      accentColor: '#C5A46D',
      backgroundColor: '#F5F5FF',
      cardBackground: '#FFFFFF',
      textColor: '#252525',
      headingColor: '#252525',
      headerBackground: '#FFFFFF',
      footerBackground: '#6B5B95',
    },
    {
      name: 'Minimal Classic',
      isDefault: false,
      isActive: false,
      primaryColor: '#000000',
      secondaryColor: '#E8D5CF',
      accentColor: '#C5A46D',
      backgroundColor: '#FFFFFF',
      cardBackground: '#FFFFFF',
      textColor: '#252525',
      headingColor: '#000000',
      headerBackground: '#FFFFFF',
      footerBackground: '#000000',
    },
    {
      name: 'Earthy Premium',
      isDefault: false,
      isActive: false,
      primaryColor: '#8B7355',
      secondaryColor: '#E8D5CF',
      accentColor: '#C5A46D',
      backgroundColor: '#F5F0E6',
      cardBackground: '#FFFFFF',
      textColor: '#252525',
      headingColor: '#252525',
      headerBackground: '#FFFFFF',
      footerBackground: '#8B7355',
    },
    {
      name: 'Royal Luxury',
      isDefault: false,
      isActive: false,
      primaryColor: '#1E3A5F',
      secondaryColor: '#E8D5CF',
      accentColor: '#C5A46D',
      backgroundColor: '#F8F5F0',
      cardBackground: '#FFFFFF',
      textColor: '#252525',
      headingColor: '#252525',
      headerBackground: '#FFFFFF',
      footerBackground: '#1E3A5F',
    },
  ];

  for (const preset of themePresets) {
    const slug = preset.name.toLowerCase().replace(/\s+/g, '-');
    await prisma.themeSettings.upsert({
      where: { id: `theme-${slug}` },
      update: {},
      create: {
        id: `theme-${slug}`,
        ...preset,
      },
    });
  }

  console.log('✅ Theme presets created');

  // Create Site Settings
  await prisma.siteSettings.upsert({
    where: { id: 'site-default' },
    update: {},
    create: {
      id: 'site-default',
      websiteName: 'Affiliate Marketplace',
      websiteTagline: 'Discover products from your favorite platforms',
      contactEmail: 'contact@example.com',
      defaultCurrency: 'INR',
      defaultLanguage: 'en',
      affiliateDisclosure: 'This website may earn commissions through qualifying affiliate purchases. Purchases, payments, deliveries, returns, and refunds are handled by the respective merchants.',
      showNewsletter: true,
    },
  });

  console.log('✅ Site settings created');

  // Create Navigation Menus
  const mainMenu = await prisma.navigationMenu.upsert({
    where: { name: 'Main Navigation' },
    update: {},
    create: {
      name: 'Main Navigation',
      location: 'header',
      isActive: true,
    },
  });

  const footerMenu = await prisma.navigationMenu.upsert({
    where: { name: 'Footer Navigation' },
    update: {},
    create: {
      name: 'Footer Navigation',
      location: 'footer',
      isActive: true,
    },
  });

  console.log('✅ Navigation menus created');

  // Create Navigation Items
  const mainNavItems = [
    { label: 'Home', link: '/', order: 1 },
    { label: 'Amazon', link: '/amazon', order: 2 },
    { label: 'Flipkart', link: '/flipkart', order: 3 },
    { label: 'Meesho', link: '/meesho', order: 4 },
    { label: 'Myntra', link: '/myntra', order: 5 },
    { label: 'Pinterest', link: '/pinterest', order: 6 },
    { label: 'All Products', link: '/products', order: 7 },
    { label: 'Deals', link: '/deals', order: 8 },
  ];

  for (const item of mainNavItems) {
    const itemId = `nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`;
    await prisma.navigationItem.upsert({
      where: { id: itemId },
      update: {},
      create: {
        id: itemId,
        menuId: mainMenu.id,
        label: item.label,
        link: item.link,
        order: item.order,
      },
    });
  }

  const footerNavItems = [
    { label: 'About Us', link: '/about', order: 1 },
    { label: 'Contact', link: '/contact', order: 2 },
    { label: 'Privacy Policy', link: '/privacy-policy', order: 3 },
    { label: 'Terms', link: '/terms', order: 4 },
    { label: 'FAQ', link: '/faq', order: 5 },
  ];

  for (const item of footerNavItems) {
    const itemId = `footer-${item.label.toLowerCase().replace(/\s+/g, '-')}`;
    await prisma.navigationItem.upsert({
      where: { id: itemId },
      update: {},
      create: {
        id: itemId,
        menuId: footerMenu.id,
        label: item.label,
        link: item.link,
        order: item.order,
      },
    });
  }

  console.log('✅ Navigation items created');

  // Create Page Templates
  await prisma.pageTemplate.upsert({
    where: { id: 'tpl-homepage' },
    update: {},
    create: {
      id: 'tpl-homepage',
      name: 'Homepage Template',
      type: 'homepage',
      layout: {
        sections: [
          { type: 'announcement-bar' },
          { type: 'hero-slider' },
          { type: 'platform-grid' },
          { type: 'category-grid' },
          { type: 'trending-products' },
          { type: 'featured-products' },
          { type: 'newsletter' },
        ],
      },
      isDefault: true,
    },
  });

  await prisma.pageTemplate.upsert({
    where: { id: 'tpl-platform' },
    update: {},
    create: {
      id: 'tpl-platform',
      name: 'Platform Page Template',
      type: 'platform',
      layout: {
        sections: [
          { type: 'hero-banner' },
          { type: 'category-grid' },
          { type: 'product-grid' },
        ],
      },
      isDefault: true,
    },
  });

  await prisma.pageTemplate.upsert({
    where: { id: 'tpl-category' },
    update: {},
    create: {
      id: 'tpl-category',
      name: 'Category Page Template',
      type: 'category',
      layout: {
        sections: [
          { type: 'hero-banner' },
          { type: 'subcategory-grid' },
          { type: 'product-grid' },
        ],
      },
      isDefault: true,
    },
  });

  await prisma.pageTemplate.upsert({
    where: { id: 'tpl-product' },
    update: {},
    create: {
      id: 'tpl-product',
      name: 'Product Page Template',
      type: 'product',
      layout: {
        sections: [
          { type: 'product-details' },
          { type: 'related-products' },
        ],
      },
      isDefault: true,
    },
  });

  console.log('✅ Page templates created');

  // Create initial Pages
  const homepageTemplate = await prisma.pageTemplate.findUnique({
    where: { id: 'tpl-homepage' },
  });

  await prisma.page.upsert({
    where: { slug: 'home' },
    update: {},
    create: {
      name: 'Homepage',
      slug: 'home',
      title: 'Home',
      description: 'Welcome to our affiliate marketplace',
      status: 'PUBLISHED',
      templateId: homepageTemplate?.id,
      layoutConfig: {
        sections: [
          {
            type: 'hero-slider',
            enabled: true,
            config: {
              autoplay: true,
              interval: 5000,
            },
          },
          {
            type: 'platform-grid',
            enabled: true,
            config: {
              columns: 5,
            },
          },
          {
            type: 'category-grid',
            enabled: true,
            config: {
              columns: 4,
            },
          },
        ],
      },
    },
  });

  // Create platform pages
  for (const platformSlug of ['amazon', 'flipkart', 'meesho', 'myntra', 'pinterest']) {
    const platform = await prisma.platform.findUnique({ where: { slug: platformSlug } });
    const platformTemplate = await prisma.pageTemplate.findUnique({
      where: { id: 'tpl-platform' },
    });

    if (platform && platformTemplate) {
      await prisma.page.upsert({
        where: { slug: platformSlug },
        update: {},
        create: {
          name: `${platform.name} Page`,
          slug: platformSlug,
          title: platform.name,
          description: platform.description,
          status: 'PUBLISHED',
          templateId: platformTemplate.id,
          platformId: platform.id,
          layoutConfig: {
            sections: [
              {
                type: 'hero-banner',
                enabled: true,
              },
              {
                type: 'category-grid',
                enabled: true,
              },
              {
                type: 'product-grid',
                enabled: true,
              },
            ],
          },
        },
      });
    }
  }

  console.log('✅ Initial pages created');

  // Create Footer Settings
  await prisma.footerSettings.upsert({
    where: { id: 'footer-default' },
    update: {},
    create: {
      id: 'footer-default',
      description: 'Your one-stop destination for discovering products from Amazon, Flipkart, Meesho, Myntra, and more.',
      columns: [
        {
          title: 'Platforms',
          links: [
            { label: 'Amazon', link: '/amazon' },
            { label: 'Flipkart', link: '/flipkart' },
            { label: 'Meesho', link: '/meesho' },
            { label: 'Myntra', link: '/myntra' },
          ],
        },
        {
          title: 'Categories',
          links: [
            { label: "Men's Fashion", link: '/categories/mens-fashion' },
            { label: "Women's Fashion", link: '/categories/womens-fashion' },
            { label: 'Electronics', link: '/categories/electronics' },
            { label: 'Home & Kitchen', link: '/categories/home-kitchen' },
          ],
        },
        {
          title: 'Quick Links',
          links: [
            { label: 'About Us', link: '/about' },
            { label: 'Contact', link: '/contact' },
            { label: 'FAQ', link: '/faq' },
            { label: 'Privacy Policy', link: '/privacy-policy' },
          ],
        },
      ],
      socialLinks: {
        facebook: '#',
        twitter: '#',
        instagram: '#',
        pinterest: '#',
      },
      showAffiliateDisclosure: true,
    },
  });

  console.log('✅ Footer settings created');

  // Create SEO Settings
  await prisma.seoSettings.upsert({
    where: { id: 'seo-default' },
    update: {},
    create: {
      id: 'seo-default',
      sitemapEnabled: true,
      robotsTxt: 'User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api',
    },
  });

  console.log('✅ SEO settings created');

  console.log('🎉 Seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
