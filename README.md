# Premium Affiliate Marketplace

A complete, production-ready affiliate marketplace website built with Next.js, featuring support for Amazon, Flipkart, Meesho, Myntra, and Pinterest product discovery.

## 🚀 Tech Stack

- **Frontend Framework**: Next.js 16 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **Database**: SQLite (development) / PostgreSQL (production)
- **ORM**: Prisma
- **Authentication**: NextAuth.js
- **Image Storage**: Cloudinary (configured)
- **Icons**: Lucide React
- **Animations**: Framer Motion
- **Forms**: React Hook Form + Zod
- **Drag & Drop**: dnd-kit
- **Charts**: Recharts

## 📋 Features Implemented

### ✅ Phase 1: Project Setup & Database
- Next.js project with TypeScript and Tailwind CSS
- Prisma ORM with SQLite database
- Complete database schema with 25+ models
- Database migrations
- Seed script with default platforms, categories, roles, and settings

### ✅ Phase 2: Admin Panel Core
- Secure admin authentication with NextAuth.js
- Role-based access control (Super Admin, Content Manager, Product Manager)
- Professional admin dashboard with collapsible sidebar
- Platform CRUD operations
- Category and subcategory CRUD operations
- Dashboard with real-time statistics

### ✅ Phase 4: Public Website Core
- Premium homepage with hero section, platform grid, category grid, and featured products
- Dynamic platform pages (Amazon, Flipkart, Meesho, Myntra, Pinterest)
- Dynamic category and subcategory pages
- All products listing page
- All categories listing page
- Custom 404 page
- Responsive header with mobile menu
- Elegant footer with newsletter subscription
- Forest Luxury theme with premium color palette

## 🎨 Design System

### Color Palette
- **Primary Forest Green**: #233D35
- **Warm Ivory Background**: #F8F5F0
- **Soft Blush Secondary**: #E8D5CF
- **Champagne Gold Accent**: #C5A46D
- **Charcoal Text**: #252525
- **White Card Background**: #FFFFFF

### Typography
- **Headings**: Playfair Display (serif)
- **Body**: Inter (sans-serif)

## 🗄️ Database Schema

The database includes models for:
- Admin authentication (AdminUser, Role, Permission)
- Platforms (Platform, PlatformCategory)
- Categories (Category with hierarchy support)
- Products (Product, ProductImage, ProductCategory, ProductVariant)
- Collections (Collection, CollectionProduct)
- Pinterest Inspiration (InspirationPost, InspirationImage, InspirationCollection)
- CMS Pages (Page, PageSection, PageTemplate, PageRevision)
- Theme Settings (ThemeSettings, ThemeRevision)
- Site Settings (SiteSettings, NavigationMenu, NavigationItem, FooterSettings)
- SEO (SeoSettings)
- Affiliate Links (AffiliateLink, AffiliateClick)
- Marketing (ContactEnquiry, NewsletterSubscriber)
- System (Redirect, AuditLog, MediaAsset, Banner)

## 🔐 Default Admin Credentials

- **Email**: admin@example.com
- **Password**: admin123

⚠️ **Important**: Change these credentials in production!

## 📦 Installation

1. **Clone the repository**
   ```bash
   cd /path/to/project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Copy `.env.example` to `.env` and configure:
   ```bash
   cp .env.example .env
   ```
   
   Required variables:
   - `DATABASE_URL` - Database connection string
   - `AUTH_SECRET` - Secret for NextAuth.js
   - `CLOUDINARY_CLOUD_NAME` - Cloudinary cloud name
   - `CLOUDINARY_API_KEY` - Cloudinary API key
   - `CLOUDINARY_API_SECRET` - Cloudinary API secret
   - `NEXT_PUBLIC_SITE_URL` - Your site URL

4. **Run database migrations**
   ```bash
   npx prisma migrate dev
   ```

5. **Seed the database**
   ```bash
   npm run db:seed
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

7. **Open your browser**
   - Public site: http://localhost:3000
   - Admin panel: http://localhost:3000/admin/login

## 🛠️ Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:seed` - Seed the database

## 📁 Project Structure

```
affiliate-marketplace/
├── prisma/
│   ├── schema.prisma          # Database schema
│   ├── seed.ts                # Database seed script
│   └── migrations/            # Database migrations
├── src/
│   ├── app/
│   │   ├── admin/             # Admin panel pages
│   │   │   ├── dashboard/     # Admin dashboard
│   │   │   ├── login/         # Admin login
│   │   │   ├── platforms/     # Platform management
│   │   │   └── categories/    # Category management
│   │   ├── [platform]/        # Dynamic platform pages
│   │   ├── [platform]/[category]/  # Platform category pages
│   │   ├── products/          # Products listing
│   │   ├── categories/        # Categories listing
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Homepage
│   │   └── not-found.tsx      # 404 page
│   ├── components/
│   │   ├── Header.tsx         # Site header
│   │   └── Footer.tsx         # Site footer
│   └── lib/
│       ├── prisma.ts          # Prisma client
│       └── auth.ts            # NextAuth configuration
├── .env.example               # Environment variables template
├── next.config.ts             # Next.js configuration
├── package.json               # Dependencies
└── README.md                  # This file
```

## 🌐 Available Routes

### Public Routes
- `/` - Homepage
- `/amazon` - Amazon platform page
- `/flipkart` - Flipkart platform page
- `/meesho` - Meesho platform page
- `/myntra` - Myntra platform page
- `/pinterest` - Pinterest discovery page
- `/products` - All products
- `/categories` - All categories
- `/[platform]/[category]` - Platform-specific category
- `/[platform]/[category]/[subcategory]` - Platform-specific subcategory
- `/categories/[slug]` - Global category page
- `/categories/[slug]/[slug]` - Global subcategory page

### Admin Routes
- `/admin/login` - Admin login
- `/admin/dashboard` - Admin dashboard
- `/admin/platforms` - Platform management
- `/admin/categories` - Category management
- `/admin/products` - Product management (UI not implemented)
- `/admin/pages` - Page management (UI not implemented)
- `/admin/design` - Design management (UI not implemented)
- `/admin/marketing` - Marketing management (UI not implemented)
- `/admin/settings` - Settings management (UI not implemented)

## 🔄 Features Still Needed

### Phase 2 Remaining
- Product CRUD with image uploads
- Cloudinary media library integration

### Phase 3: CMS & Design
- Dynamic CMS page builder with drag-and-drop
- Reusable page section renderer
- Theme customizer with live preview
- Header and footer management in admin

### Phase 4 Remaining
- Pinterest inspiration pages with masonry layout
- Individual product detail pages

### Phase 5: Additional Features
- Search functionality
- Filters and sorting
- Wishlist system with local storage
- Affiliate link management
- Click analytics tracking
- Contact and newsletter forms
- SEO system with dynamic metadata
- Legal pages (Privacy, Terms, Affiliate Disclosure)

### Phase 6: Testing & Deployment
- Complete testing of all features
- Production build verification
- Vercel deployment configuration

## 🚀 Deployment

### Vercel Deployment

1. Push your code to GitHub
2. Import project in Vercel
3. Configure environment variables in Vercel dashboard
4. Deploy

### Environment Variables for Production

```env
DATABASE_URL=postgresql://user:password@host:5432/database
AUTH_SECRET=your-production-secret
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
```

## 📝 Notes

- Currently using SQLite for development. Switch to PostgreSQL for production.
- Cloudinary is configured but not fully integrated for image uploads.
- The admin panel has partial implementation - core CRUD for platforms and categories is complete.
- Public-facing pages are functional with database-driven content.
- Theme presets are seeded but theme customizer UI is not implemented.

## 🤝 Contributing

This is a demonstration project. For production use, complete the remaining features and thoroughly test all functionality.

## 📄 License

This project is provided as-is for educational and demonstration purposes.

## 🆘 Support

For issues or questions, please refer to the documentation of the respective libraries used:
- [Next.js](https://nextjs.org/docs)
- [Prisma](https://www.prisma.io/docs)
- [NextAuth.js](https://next-auth.js.org)
- [Tailwind CSS](https://tailwindcss.com/docs)
