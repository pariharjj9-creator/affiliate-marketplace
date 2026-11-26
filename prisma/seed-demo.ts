import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();
const IMG_DIR = path.join(process.cwd(), 'public', 'demo', 'products');
const PIN_DIR = path.join(process.cwd(), 'public', 'demo', 'pinterest');

// Generate simple branded SVG placeholder images locally
function svgImage(label: string, color: string, sub: string = ''): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
  <rect width="800" height="800" fill="${color}"/>
  <rect x="40" y="40" width="720" height="720" rx="24" fill="none" stroke="rgba(255,255,255,0.25)" stroke-width="2"/>
  <text x="400" y="360" font-family="Georgia,serif" font-size="42" fill="#fff" text-anchor="middle" font-weight="bold">${label}</text>
  <text x="400" y="430" font-family="Arial,sans-serif" font-size="22" fill="rgba(255,255,255,0.75)" text-anchor="middle">${sub || 'DEMO PRODUCT'}</text>
  <circle cx="400" cy="520" r="60" fill="rgba(255,255,255,0.12)"/>
</svg>`;
}

const PALETTES: [string, string][] = [
  ['#233D35', '#C5A46D'], ['#E8D5CF', '#233D35'], ['#C5A46D', '#233D35'],
  ['#252525', '#C5A46D'], ['#F8F5F0', '#233D35'], ['#1a2e27', '#E8D5CF'],
];

let imgCounter = 0;
function demoImage(label: string): string {
  const [bg, fg] = PALETTES[imgCounter % PALETTES.length];
  imgCounter++;
  const fileName = `demo-${imgCounter}.svg`;
  if (!fs.existsSync(IMG_DIR)) fs.mkdirSync(IMG_DIR, { recursive: true });
  fs.writeFileSync(path.join(IMG_DIR, fileName), svgImage(label, bg));
  return `/demo/products/${fileName}`;
}

function pinImage(label: string, idx: number): string {
  if (!fs.existsSync(PIN_DIR)) fs.mkdirSync(PIN_DIR, { recursive: true });
  const [bg] = PALETTES[idx % PALETTES.length];
  const fileName = `pin-${idx + 1}.svg`;
  fs.writeFileSync(path.join(PIN_DIR, fileName), svgImage(label, bg, 'INSPIRATION'));
  return `/demo/pinterest/${fileName}`;
}

interface DemoProduct {
  name: string;
  slug: string;
  platform: string;
  category: string;      // parent category slug
  subcategory?: string;  // subcategory slug
  price: number;
  originalPrice: number;
  sizes?: string[];
  colors?: string[];
  badges?: { featured?: boolean; trending?: boolean; deal?: boolean; new?: boolean };
  desc?: string;
}

const PRODUCTS: DemoProduct[] = [
  // Men's Fashion
  { name: "Oversized Cotton T-Shirt", slug: 'oversized-cotton-tshirt', platform: 'amazon', category: 'mens-fashion', subcategory: 'mens-fashion-t-shirts', price: 799, originalPrice: 1499, sizes: ['S','M','L','XL','XXL'], colors: ['Black','White','Navy','Olive'], badges: { trending: true, new: true } },
  { name: "Classic Polo T-Shirt", slug: 'classic-polo-tshirt', platform: 'flipkart', category: 'mens-fashion', subcategory: 'mens-fashion-polo-t-shirts', price: 999, originalPrice: 1999, sizes: ['S','M','L','XL'], colors: ['Navy','Black','Maroon'], badges: { featured: true } },
  { name: "Minimal Graphic T-Shirt", slug: 'minimal-graphic-tshirt', platform: 'meesho', category: 'mens-fashion', subcategory: 'mens-fashion-t-shirts', price: 449, originalPrice: 899, sizes: ['M','L','XL'], colors: ['White','Black','Grey'], badges: { deal: true } },
  { name: "Premium Solid T-Shirt", slug: 'premium-solid-tshirt', platform: 'myntra', category: 'mens-fashion', subcategory: 'mens-fashion-t-shirts', price: 1299, originalPrice: 2499, sizes: ['S','M','L','XL','XXL'], colors: ['Charcoal','White','Beige'], badges: { featured: true, trending: true } },
  { name: "Slim Fit Casual Shirt", slug: 'slim-fit-casual-shirt', platform: 'amazon', category: 'mens-fashion', subcategory: 'mens-fashion-shirts', price: 1499, originalPrice: 2799, sizes: ['S','M','L','XL'], colors: ['Blue','White','Grey'], badges: { new: true } },
  { name: "Stretchable Denim Jeans", slug: 'stretchable-denim-jeans', platform: 'flipkart', category: 'mens-fashion', subcategory: 'mens-fashion-jeans', price: 1899, originalPrice: 3499, sizes: ['30','32','34','36','38'], colors: ['Blue','Black','Light Blue'], badges: { deal: true, trending: true } },
  // Women's Fashion
  { name: "Floral Summer Dress", slug: 'floral-summer-dress', platform: 'myntra', category: 'womens-fashion', subcategory: 'womens-fashion-dresses', price: 2199, originalPrice: 3999, sizes: ['XS','S','M','L','XL'], colors: ['Pink','Blue','Yellow'], badges: { featured: true, trending: true } },
  { name: "Elegant Kurta Set", slug: 'elegant-kurta-set', platform: 'amazon', category: 'womens-fashion', subcategory: 'womens-fashion-kurta-sets', price: 1599, originalPrice: 2999, sizes: ['S','M','L','XL'], colors: ['Maroon','Beige','Green'], badges: { new: true } },
  { name: "Casual Co-ord Set", slug: 'casual-coord-set', platform: 'meesho', category: 'womens-fashion', subcategory: 'womens-fashion-co-ord-sets', price: 899, originalPrice: 1799, sizes: ['S','M','L','XL'], colors: ['White','Black','Pink'], badges: { deal: true } },
  { name: "Classic Denim Jeans", slug: 'classic-denim-jeans-women', platform: 'flipkart', category: 'womens-fashion', subcategory: 'womens-fashion-jeans', price: 1299, originalPrice: 2499, sizes: ['26','28','30','32','34'], colors: ['Blue','Black'], badges: { featured: true } },
  { name: "Printed Cotton Saree", slug: 'printed-cotton-saree', platform: 'myntra', category: 'womens-fashion', subcategory: 'womens-fashion-sarees', price: 1799, originalPrice: 3499, sizes: ['Free Size'], colors: ['Red','Pink','Blue'], badges: { trending: true } },
  // Electronics
  { name: "Wireless Earbuds Pro", slug: 'wireless-earbuds-pro', platform: 'amazon', category: 'electronics', subcategory: 'electronics-earbuds', price: 2499, originalPrice: 4999, colors: ['Black','White'], badges: { featured: true, trending: true, deal: true } },
  { name: "Bluetooth Headphones", slug: 'bluetooth-headphones', platform: 'flipkart', category: 'electronics', subcategory: 'electronics-headphones', price: 1899, originalPrice: 3999, colors: ['Black','Silver'], badges: { deal: true } },
  { name: "Smart Fitness Watch", slug: 'smart-fitness-watch', platform: 'amazon', category: 'electronics', subcategory: 'electronics-smartwatches', price: 3499, originalPrice: 6999, colors: ['Black','Silver','Rose Gold'], badges: { trending: true, new: true } },
  { name: "Portable Bluetooth Speaker", slug: 'portable-bluetooth-speaker', platform: 'flipkart', category: 'electronics', subcategory: 'electronics-speakers', price: 1299, originalPrice: 2599, colors: ['Black','Blue'], badges: { deal: true } },
  // Footwear
  { name: "White Casual Sneakers", slug: 'white-casual-sneakers', platform: 'flipkart', category: 'footwear', subcategory: 'footwear-sneakers', price: 1599, originalPrice: 3199, sizes: ['UK6','UK7','UK8','UK9','UK10'], colors: ['White','Black'], badges: { featured: true, trending: true } },
  { name: "Running Shoes", slug: 'running-shoes', platform: 'amazon', category: 'footwear', subcategory: 'footwear-sports-shoes', price: 2799, originalPrice: 5499, sizes: ['UK6','UK7','UK8','UK9'], colors: ['Black','Red','Blue'], badges: { trending: true } },
  { name: "Classic Formal Shoes", slug: 'classic-formal-shoes', platform: 'myntra', category: 'footwear', subcategory: 'footwear-formal-shoes', price: 2299, originalPrice: 4499, sizes: ['UK7','UK8','UK9','UK10'], colors: ['Black','Brown'], badges: { featured: true } },
  { name: "Comfortable Sandals", slug: 'comfortable-sandals', platform: 'meesho', category: 'footwear', subcategory: 'footwear-sandals', price: 699, originalPrice: 1399, sizes: ['UK6','UK7','UK8','UK9'], colors: ['Brown','Black','Beige'], badges: { deal: true, new: true } },
  // Beauty
  { name: "Vitamin C Face Serum", slug: 'vitamin-c-face-serum', platform: 'amazon', category: 'beauty-personal-care', subcategory: 'beauty-personal-care-skincare', price: 899, originalPrice: 1799, badges: { featured: true, trending: true } },
  { name: "Hydrating Moisturizer", slug: 'hydrating-moisturizer', platform: 'flipkart', category: 'beauty-personal-care', subcategory: 'beauty-personal-care-skincare', price: 649, originalPrice: 1299, badges: { deal: true } },
  { name: "Long Lasting Lipstick Set", slug: 'lipstick-set', platform: 'meesho', category: 'beauty-personal-care', subcategory: 'beauty-personal-care-makeup', price: 499, originalPrice: 999, badges: { new: true } },
  // Home & Kitchen
  { name: "Ceramic Dinner Set", slug: 'ceramic-dinner-set', platform: 'amazon', category: 'home-kitchen', subcategory: 'home-kitchen-kitchen-accessories', price: 1999, originalPrice: 3999, badges: { featured: true } },
  { name: "Luxury Bed Linen Set", slug: 'luxury-bed-linen-set', platform: 'flipkart', category: 'home-kitchen', subcategory: 'home-kitchen-bedding', price: 1499, originalPrice: 2999, badges: { deal: true, trending: true } },
  { name: "Aesthetic Wall Art", slug: 'aesthetic-wall-art', platform: 'meesho', category: 'home-kitchen', subcategory: 'home-kitchen-home-decor', price: 799, originalPrice: 1599, badges: { new: true } },
  { name: "LED Desk Lamp", slug: 'led-desk-lamp', platform: 'amazon', category: 'home-kitchen', subcategory: 'home-kitchen-lighting', price: 1099, originalPrice: 2199, badges: { deal: true } },
  // Accessories
  { name: "Minimalist Leather Watch", slug: 'minimalist-leather-watch', platform: 'myntra', category: 'accessories', subcategory: 'accessories-watches', price: 2499, originalPrice: 4999, colors: ['Brown','Black'], badges: { featured: true, trending: true } },
  { name: "Polarized Sunglasses", slug: 'polarized-sunglasses', platform: 'flipkart', category: 'accessories', subcategory: 'accessories-sunglasses', price: 1299, originalPrice: 2599, colors: ['Black','Brown'], badges: { deal: true } },
  { name: "Canvas Tote Bag", slug: 'canvas-tote-bag', platform: 'meesho', category: 'accessories', subcategory: 'accessories-handbags', price: 599, originalPrice: 1199, colors: ['Beige','Black','White'], badges: { new: true } },
];

async function main() {
  console.log('🌱 Seeding demo products...');
  const platforms = await prisma.platform.findMany();
  const pMap = Object.fromEntries(platforms.map(p => [p.slug, p.id]));
  const cats = await prisma.category.findMany();
  const cMap = Object.fromEntries(cats.map(c => [c.slug, c.id]));

  let created = 0, skipped = 0;
  for (const p of PRODUCTS) {
    const platformId = pMap[p.platform];
    const categoryId = cMap[p.category];
    const subId = p.subcategory ? cMap[p.subcategory] : null;
    if (!platformId || !categoryId) { skipped++; continue; }

    const exists = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (exists) { skipped++; continue; }

    const imgs = [1, 2, 3, 4].map(i => `/demo/products/demo-${imgCounter - PRODUCTS.indexOf(p) * 4 + i < 1 ? 1 : (imgCounter % PALETTES.length) + 1}.svg`);
    // Simpler: generate 4 images per product
    const productImages = [0, 1, 2, 3].map(i => demoImage(p.name));

    const discount = Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100);
    await prisma.product.create({
      data: {
        name: p.name,
        slug: p.slug,
        platformId,
        status: 'PUBLISHED',
        affiliateUrl: '#demo-disabled',
        originalUrl: '#demo',
        originalPrice: p.originalPrice,
        currentPrice: p.price,
        discount,
        currency: 'INR',
        shortDescription: `Demo product: ${p.name}. Demonstration content only — affiliate link disabled until configured by admin.`,
        fullDescription: `${p.name} — premium demonstration product for the affiliate marketplace. This is sample content for development purposes.`,
        highlights: ['Premium quality', 'Demo content', 'Free shipping on eligible orders'],
        specifications: { material: 'Premium materials', warranty: '1 year', demo: true },
        availableSizes: p.sizes || [],
        availableColors: p.colors || [],
        isFeatured: p.badges?.featured || false,
        isTrending: p.badges?.trending || false,
        isBestDeal: p.badges?.deal || false,
        isNewArrival: p.badges?.new || false,
        images: { create: productImages.map((url, i) => ({ url, altText: p.name, isMain: i === 0, order: i })) },
        categories: { create: [
          { categoryId, isPrimary: true },
          ...(subId ? [{ categoryId: subId, isPrimary: false }] : []),
        ]},
      },
    });
    created++;
  }
  console.log(`✅ Demo products: ${created} created, ${skipped} skipped`);

  // Pinterest demo posts
  const collections = await prisma.inspirationCollection.findMany();
  const posts = [
    { title: "Men's Minimalist Outfit Ideas", slug: 'mens-minimalist-outfit', collection: 'mens-fashion' },
    { title: "Women's Summer Style Guide", slug: 'womens-summer-style', collection: 'womens-fashion' },
    { title: "Aesthetic Bedroom Decor", slug: 'aesthetic-bedroom-decor', collection: 'home-decor' },
    { title: "Everyday Beauty Essentials", slug: 'everyday-beauty-essentials', collection: 'beauty' },
    { title: "Capsule Wardrobe Essentials", slug: 'capsule-wardrobe', collection: 'lifestyle' },
    { title: "Cozy Home Decor Ideas", slug: 'cozy-home-decor', collection: 'home-decor' },
    { title: "Men's Street Style", slug: 'mens-street-style', collection: 'mens-fashion' },
    { title: "Women's Festive Looks", slug: 'womens-festive-looks', collection: 'womens-fashion' },
  ];
  let pinCreated = 0;
  for (let i = 0; i < posts.length; i++) {
    const post = posts[i];
    const exists = await prisma.inspirationPost.findUnique({ where: { slug: post.slug } });
    if (exists) continue;
    const coll = collections.find(c => c.slug === post.collection);
    await prisma.inspirationPost.create({
      data: {
        title: post.title,
        slug: post.slug,
        description: 'Demo inspiration post — demonstration content.',
        isActive: true,
        displayOrder: i,
        collectionId: coll?.id,
        images: { create: [0, 1].map(j => ({ url: pinImage(post.title, i * 2 + j), order: j })) },
      },
    });
    pinCreated++;
  }
  console.log(`✅ Pinterest posts: ${pinCreated} created`);
  await prisma.$disconnect();
}

main().catch(e => { console.error(e); process.exit(1); });
