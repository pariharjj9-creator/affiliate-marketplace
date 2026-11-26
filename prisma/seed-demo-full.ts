import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();
const IMG_DIR = path.join(process.cwd(), 'public', 'demo', 'products');
const PIN_DIR = path.join(process.cwd(), 'public', 'demo', 'pinterest');

// ---------- Image generation (local SVG pool, attractive gradients + shapes) ----------
const PALETTES: [string, string, string][] = [
  ['#233D35', '#C5A46D', '#E8D5CF'],
  ['#E8D5CF', '#233D35', '#C5A46D'],
  ['#C5A46D', '#233D35', '#F8F5F0'],
  ['#252525', '#C5A46D', '#E8D5CF'],
  ['#F8F5F0', '#233D35', '#C5A46D'],
  ['#1a2e27', '#E8D5CF', '#C5A46D'],
  ['#3d2c29', '#C5A46D', '#E8D5CF'],
  ['#2b3a55', '#C5A46D', '#E8D5CF'],
];

function productSvg(label: string, idx: number): string {
  const [bg, accent, soft] = PALETTES[idx % PALETTES.length];
  const shapes = [
    // simple garment-ish silhouette
    `<path d="M320 220 L400 190 L480 220 L540 300 L500 330 L470 300 L470 520 L330 520 L330 300 L300 330 L260 300 Z" fill="${accent}" opacity="0.9"/>`,
    // circle badge
    `<circle cx="400" cy="380" r="90" fill="${soft}" opacity="0.5"/>`,
    // tag
    `<rect x="330" y="430" width="140" height="16" rx="8" fill="${accent}" opacity="0.7"/>`,
    `<rect x="360" y="458" width="80" height="12" rx="6" fill="${soft}" opacity="0.8"/>`,
  ];
  const shape = shapes[idx % shapes.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${bg}" stop-opacity="0.75"/>
  </linearGradient></defs>
  <rect width="800" height="800" fill="url(#g)"/>
  <circle cx="650" cy="140" r="180" fill="${accent}" opacity="0.12"/>
  <circle cx="120" cy="680" r="140" fill="${soft}" opacity="0.15"/>
  ${shape}
  <text x="400" y="640" font-family="Georgia,serif" font-size="34" fill="#fff" text-anchor="middle" font-weight="bold" opacity="0.95">${label}</text>
  <text x="400" y="690" font-family="Arial,sans-serif" font-size="20" fill="rgba(255,255,255,0.65)" text-anchor="middle">PREMIUM EDIT</text>
</svg>`;
}

function pinSvg(label: string, idx: number): string {
  const [bg, accent, soft] = PALETTES[(idx + 3) % PALETTES.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">
  <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${bg}"/><stop offset="1" stop-color="${accent}" stop-opacity="0.55"/>
  </linearGradient></defs>
  <rect width="600" height="800" fill="url(#g)"/>
  <circle cx="480" cy="160" r="150" fill="${soft}" opacity="0.25"/>
  <circle cx="90" cy="640" r="110" fill="${accent}" opacity="0.2"/>
  <rect x="150" y="330" width="300" height="220" rx="28" fill="rgba(255,255,255,0.14)"/>
  <rect x="190" y="370" width="220" height="14" rx="7" fill="rgba(255,255,255,0.55)"/>
  <rect x="190" y="404" width="160" height="14" rx="7" fill="rgba(255,255,255,0.35)"/>
  <rect x="190" y="470" width="110" height="44" rx="22" fill="${accent}"/>
  <text x="300" y="700" font-family="Georgia,serif" font-size="30" fill="#fff" text-anchor="middle" font-weight="bold">${label}</text>
  <text x="300" y="745" font-family="Arial,sans-serif" font-size="18" fill="rgba(255,255,255,0.6)" text-anchor="middle">INSPIRATION</text>
</svg>`;
}

// Generate a pool of product images once (reused across products)
const POOL_SIZE = 60;
const poolImages: string[] = [];
function ensureImagePool() {
  if (!fs.existsSync(IMG_DIR)) fs.mkdirSync(IMG_DIR, { recursive: true });
  for (let i = 1; i <= POOL_SIZE; i++) {
    const file = `pool-${i}.svg`;
    const p = path.join(IMG_DIR, file);
    if (!fs.existsSync(p)) {
      fs.writeFileSync(p, productSvg(`STYLE ${i}`, i));
    }
    poolImages.push(`/demo/products/${file}`);
  }
}

const PIN_POOL = 40;
const pinImages: string[] = [];
function ensurePinPool() {
  if (!fs.existsSync(PIN_DIR)) fs.mkdirSync(PIN_DIR, { recursive: true });
  for (let i = 1; i <= PIN_POOL; i++) {
    const file = `pool-${i}.svg`;
    const p = path.join(PIN_DIR, file);
    if (!fs.existsSync(p)) {
      fs.writeFileSync(p, pinSvg(`LOOK ${i}`, i));
    }
    pinImages.push(`/demo/pinterest/${file}`);
  }
}

// ---------- Product naming ----------
const ADJECTIVES = [
  'Classic', 'Premium', 'Essential', 'Everyday', 'Signature', 'Modern',
  'Elegant', 'Bold', 'Comfort', 'Studio', 'Atelier', 'Urban',
];
const SUFFIXES = ['', '', '', 'Pro', 'Plus', 'Essential', 'Edit', 'Select'];
const KEEP_PLURAL = new Set(['Jeans', 'Shorts', 'Trousers', 'Pants', 'Sweatshirts', 'Hoodies', 'Leggings', 'Tights', 'Scissors']);

function itemName(subName: string): string {
  // strip parent-ish prefixes already handled; use display name as-is, singularize trailing 's' where safe
  let n = subName.trim();
  if (n.endsWith('s') && !KEEP_PLURAL.has(n) && !n.endsWith('ss')) {
    n = n.slice(0, -1);
  }
  return n;
}

function productName(platformIdx: number, subName: string, i: number): string {
  const adj = ADJECTIVES[(platformIdx + i) % ADJECTIVES.length];
  const suf = SUFFIXES[(platformIdx * 3 + i) % SUFFIXES.length];
  const item = itemName(subName);
  return `${adj} ${item}${suf ? ' ' + suf : ''}`;
}

const PRICE_RANGES: Record<string, [number, number]> = {
  'mens-fashion': [399, 3999],
  'womens-fashion': [349, 4499],
  'kids-fashion': [249, 1999],
  footwear: [499, 5999],
  electronics: [999, 19999],
  'beauty-personal-care': [149, 2999],
  accessories: [299, 5999],
  'home-kitchen': [299, 7999],
  'sports-fitness': [499, 9999],
  'books-stationery': [149, 1499],
  'travel-accessories': [299, 5999],
  gifts: [199, 4999],
  lifestyle: [199, 3999],
  'office-essentials': [199, 3999],
};

const FASHION_PARENTS = new Set(['mens-fashion', 'womens-fashion', 'kids-fashion', 'footwear']);
const COLOR_PARENTS = new Set(['electronics', 'accessories', 'beauty-personal-care', 'home-kitchen', 'gifts', 'lifestyle']);

const COLORS = ['Black', 'White', 'Navy', 'Beige', 'Maroon', 'Olive', 'Grey', 'Blue', 'Pink', 'Brown'];
const SIZES_FASHION = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const SIZES_FOOTWEAR = ['UK6', 'UK7', 'UK8', 'UK9', 'UK10'];
const SIZES_KIDS = ['2-3Y', '4-5Y', '6-7Y', '8-9Y'];

function sizesFor(parentSlug: string): string[] {
  if (parentSlug === 'footwear') return SIZES_FOOTWEAR;
  if (parentSlug === 'kids-fashion') return SIZES_KIDS;
  if (FASHION_PARENTS.has(parentSlug)) return SIZES_FASHION;
  return [];
}

function colorsFor(parentSlug: string): string[] {
  if (COLOR_PARENTS.has(parentSlug) || FASHION_PARENTS.has(parentSlug)) {
    return COLORS.slice(0, 4);
  }
  return [];
}

const PLATFORM_ORDER = ['amazon', 'flipkart', 'meesho', 'myntra', 'pinterest'];

// ---------- Pinterest content ----------
const PINTEREST_COLLECTIONS: { slug: string; name: string; description: string; themeCat?: string }[] = [
  { slug: 'fashion-inspiration', name: 'Fashion Inspiration', description: 'Outfit ideas and style inspiration for every season.', themeCat: 'womens-fashion' },
  { slug: 'mens-outfit-ideas', name: "Men's Outfit Ideas", description: 'Sharp, comfortable and modern looks for men.', themeCat: 'mens-fashion' },
  { slug: 'womens-outfit-ideas', name: "Women's Outfit Ideas", description: 'Elegant and everyday styling inspiration for women.', themeCat: 'womens-fashion' },
  { slug: 'home-decor', name: 'Home Decor', description: 'Beautiful spaces and decor ideas to refresh your home.', themeCat: 'home-kitchen' },
  { slug: 'bedroom-decor', name: 'Bedroom Decor', description: 'Cozy, aesthetic bedroom ideas for better sleep.', themeCat: 'home-kitchen' },
  { slug: 'beauty-inspiration', name: 'Beauty Inspiration', description: 'Skincare, makeup and self-care routines.', themeCat: 'beauty-personal-care' },
  { slug: 'accessories-edit', name: 'Accessories', description: 'Watches, bags, sunglasses and finishing touches.', themeCat: 'accessories' },
  { slug: 'lifestyle', name: 'Lifestyle', description: 'Everyday essentials and mindful living.', themeCat: 'lifestyle' },
  { slug: 'gift-ideas', name: 'Gift Ideas', description: 'Thoughtful gifts for every occasion.', themeCat: 'gifts' },
  { slug: 'aesthetic-collections', name: 'Aesthetic Collections', description: 'Curated aesthetic edits and mood boards.', themeCat: 'lifestyle' },
];

const PIN_TITLES: Record<string, string[]> = {
  'fashion-inspiration': ['Effortless Weekend Look', 'Date Night Outfit Ideas', 'Brunch Style Inspiration', 'Vacation Wardrobe Essentials', 'Festive Fashion Picks'],
  'mens-outfit-ideas': ['Smart Casual Office Look', 'Weekend Street Style', 'Date Night Men\'s Edit', 'Travel Outfit Formula', 'Smartwatch Styling Tips'],
  'womens-outfit-ideas': ['Floral Dress Styling', 'Office Wear Inspiration', 'Co-ord Set Ideas', 'Saree Draping Inspiration', 'Summer Maxi Looks'],
  'home-decor': ['Warm Living Room Ideas', 'Shelf Styling Tips', 'Wall Art Arrangement', 'Minimalist Home Decor', ' Festive Home Accents'],
  'bedroom-decor': ['Cozy Bedroom Setup', 'Aesthetic Bed Linen Ideas', 'Nightstand Styling', 'Soft Lighting Ideas', 'Decluttered Sleep Space'],
  'beauty-inspiration': ['Morning Skincare Routine', 'Everyday Makeup Look', 'Hydrating Beauty Essentials', 'Glow-up Product Picks', 'Fragrance Layering Ideas'],
  'accessories-edit': ['Watch & Sunglasses Pairing', 'Tote Bag Outfit Ideas', 'Minimalist Wallet Picks', 'Cap Styling Ideas', 'Jewellery Layering'],
  'lifestyle': ['Slow Morning Routine', 'Desk Setup Inspiration', 'Everyday Carry Essentials', 'Minimalist Wardrobe Ideas', 'Wellness Lifestyle Picks'],
  'gift-ideas': ['Birthday Gift Ideas', 'Anniversary Gift Picks', 'Diwali Gift Guide', 'Housewarming Gifts', 'Thoughtful Small Gifts'],
  'aesthetic-collections': ['Beige Aesthetic Edit', 'Earth Tone Mood Board', 'Minimalist Aesthetic', 'Soft Feminine Aesthetic', 'Dark Academia Vibes'],
};

async function main() {
  console.log('🌱 Seeding full demo coverage...');
  ensureImagePool();
  ensurePinPool();

  const platforms = await prisma.platform.findMany();
  const pMap = Object.fromEntries(platforms.map((p) => [p.slug, p.id]));
  const cats = await prisma.category.findMany({ include: { parent: true } });
  const cMap = Object.fromEntries(cats.map((c) => [c.slug, c.id]));
  const byId = Object.fromEntries(cats.map((c) => [c.id, c]));

  // platform -> set of parent category ids (from PlatformCategory)
  const pcs = await prisma.platformCategory.findMany();
  const platformCats = new Map<string, Set<string>>();
  for (const pc of pcs) {
    if (!platformCats.has(pc.platformId)) platformCats.set(pc.platformId, new Set());
    platformCats.get(pc.platformId)!.add(pc.categoryId);
  }

  const parents = cats.filter((c) => !c.parentId);
  const subs = cats.filter((c) => c.parentId);

  let created = 0, skipped = 0;
  let imgIdx = 0;

  async function createDemoProduct(opts: {
    name: string; slug: string; platformId: string;
    parentCatId: string; subCatId?: string | null;
    parentSlug: string; subName: string; variantIdx: number;
    isFeatured?: boolean; isTrending?: boolean; isBestDeal?: boolean; isNewArrival?: boolean;
  }) {
    const exists = await prisma.product.findUnique({ where: { slug: opts.slug } });
    if (exists) { skipped++; return; }

    const [minP, maxP] = PRICE_RANGES[opts.parentSlug] || [299, 2999];
    const seed = opts.slug.length * 7 + opts.variantIdx * 13;
    const currentPrice = minP + (seed % (maxP - minP));
    const discount = 10 + (seed % 50);
    const originalPrice = Math.round(currentPrice / (1 - discount / 100));

    const sizes = sizesFor(opts.parentSlug);
    const colors = colorsFor(opts.parentSlug);

    const highlights = [
      'Premium quality materials',
      'Comfortable everyday design',
      'Easy care and durable build',
    ];
    if (opts.parentSlug === 'electronics') highlights.push('Latest model with modern features');
    if (FASHION_PARENTS.has(opts.parentSlug)) highlights.push('True to size fit');

    const specifications: Record<string, string> = {
      'Brand': 'Demo Label',
      'Material': FASHION_PARENTS.has(opts.parentSlug) ? 'Premium fabric blend' : 'High-grade materials',
      'Demo Product': 'Yes — sample content for development',
    };
    if (colors.length) specifications['Available Colors'] = colors.join(', ');
    if (sizes.length) specifications['Available Sizes'] = sizes.join(', ');

    const desc = `${opts.name} — a demonstration product in the ${byId[opts.parentCatId]?.name || 'catalog'} category. This is sample content created for development and design preview purposes only.`;

    const images = [0, 1, 2, 3].map((i) => {
      const url = poolImages[(imgIdx + i) % poolImages.length];
      return { url, altText: opts.name, isMain: i === 0, order: i };
    });
    imgIdx += 4;

    await prisma.product.create({
      data: {
        name: opts.name,
        slug: opts.slug,
        platformId: opts.platformId,
        status: 'PUBLISHED',
        affiliateUrl: '#demo-disabled',
        originalUrl: '#demo',
        originalPrice,
        currentPrice,
        discount,
        currency: 'INR',
        shortDescription: desc.slice(0, 160),
        fullDescription: desc,
        highlights,
        specifications,
        availableSizes: sizes,
        availableColors: colors,
        isFeatured: opts.isFeatured || false,
        isTrending: opts.isTrending || false,
        isBestDeal: opts.isBestDeal || false,
        isNewArrival: opts.isNewArrival || false,
        priceUpdatedAt: new Date(),
        seoTitle: `${opts.name} | Demo`,
        seoDescription: desc.slice(0, 155),
        images: { create: images },
        categories: {
          create: [
            { categoryId: opts.parentCatId, isPrimary: true },
            ...(opts.subCatId ? [{ categoryId: opts.subCatId, isPrimary: false }] : []),
          ],
        },
      },
    });
    created++;
  }

  // 1) For each parent category: ensure >=4 products per applicable platform.
  //    For parents WITH subcategories: distribute across subs (round-robin) so every
  //    platform+subcategory page has >=4 products.
  //    For parents WITHOUT subcategories: attach directly to parent.
  for (const parent of parents) {
    const childSubs = subs.filter((s) => s.parentId === parent.id);
    const applicablePlatforms = platforms.filter((p) => platformCats.get(p.id)?.has(parent.id));
    if (applicablePlatforms.length === 0) continue;

    if (childSubs.length > 0) {
      // 4 products per (platform, subcategory)
      for (const sub of childSubs) {
        for (const platform of applicablePlatforms) {
          for (let i = 0; i < 4; i++) {
            const pIdx = PLATFORM_ORDER.indexOf(platform.slug);
            await createDemoProduct({
              name: productName(pIdx >= 0 ? pIdx : 0, sub.name, i),
              slug: `${platform.slug}-${sub.slug}-${i + 1}`,
              platformId: platform.id,
              parentCatId: parent.id,
              subCatId: sub.id,
              parentSlug: parent.slug,
              subName: sub.name,
              variantIdx: i,
              isFeatured: i === 0 && sub.displayOrder % 3 === 0,
              isTrending: i === 1 && sub.displayOrder % 4 === 0,
              isBestDeal: i === 2 && sub.displayOrder % 5 === 0,
              isNewArrival: i === 3 && sub.displayOrder % 6 === 0,
            });
          }
        }
      }
      // Also add 2 products directly on parent per platform for parent-level richness
      for (const platform of applicablePlatforms) {
        for (let i = 0; i < 2; i++) {
          const pIdx = PLATFORM_ORDER.indexOf(platform.slug);
          await createDemoProduct({
            name: `${ADJECTIVES[(pIdx + i) % ADJECTIVES.length]} ${itemName(parent.name)} Pick ${i + 1}`,
            slug: `${platform.slug}-${parent.slug}-general-${i + 1}`,
            platformId: platform.id,
            parentCatId: parent.id,
            subCatId: null,
            parentSlug: parent.slug,
            subName: parent.name,
            variantIdx: i + 10,
          });
        }
      }
    } else {
      // Parent-only category: 4 products per applicable platform on the parent
      for (const platform of applicablePlatforms) {
        for (let i = 0; i < 4; i++) {
          const pIdx = PLATFORM_ORDER.indexOf(platform.slug);
          await createDemoProduct({
            name: productName(pIdx >= 0 ? pIdx : 0, parent.name, i),
            slug: `${platform.slug}-${parent.slug}-${i + 1}`,
            platformId: platform.id,
            parentCatId: parent.id,
            subCatId: null,
            parentSlug: parent.slug,
            subName: parent.name,
            variantIdx: i,
            isFeatured: i === 0,
            isTrending: i === 1,
            isBestDeal: i === 2,
            isNewArrival: i === 3,
          });
        }
      }
    }
  }

  console.log(`✅ Demo products: ${created} created, ${skipped} skipped`);

  // ---------- Pinterest collections + posts ----------
  const allProducts = await prisma.product.findMany({
    where: { status: 'PUBLISHED' },
    include: { categories: { include: { category: true } } },
    take: 400,
  });

  let collCreated = 0, postCreated = 0, pinLinked = 0;
  let pinIdx = 0;

  for (const collDef of PINTEREST_COLLECTIONS) {
    let coll = await prisma.inspirationCollection.findUnique({ where: { slug: collDef.slug } });
    if (!coll) {
      coll = await prisma.inspirationCollection.create({
        data: {
          name: collDef.name,
          slug: collDef.slug,
          description: collDef.description,
          isActive: true,
          displayOrder: collCreated,
        },
      });
      collCreated++;
    }

    const titles = PIN_TITLES[collDef.slug] || ['Inspiration Post'];
    // pick products matching theme category
    const themeProducts = allProducts.filter((p) =>
      p.categories.some((pc) => pc.category.slug === collDef.themeCat || pc.category.slug.startsWith(collDef.themeCat || '___'))
    );
    const pool = themeProducts.length >= 3 ? themeProducts : allProducts;

    for (let i = 0; i < titles.length; i++) {
      const slug = `${collDef.slug}-${i + 1}`;
      const exists = await prisma.inspirationPost.findUnique({ where: { slug } });
      if (exists) continue;

      const img1 = pinImages[pinIdx % pinImages.length];
      const img2 = pinImages[(pinIdx + 7) % pinImages.length];
      pinIdx += 2;

      const post = await prisma.inspirationPost.create({
        data: {
          title: titles[i],
          slug,
          description: `${titles[i]} — curated inspiration with shoppable products. Demo content for the marketplace.`,
          isActive: true,
          isFeatured: i === 0,
          displayOrder: postCreated,
          collectionId: coll.id,
          seoTitle: `${titles[i]} | Inspiration`,
          images: {
            create: [
              { url: img1, altText: titles[i], order: 0 },
              { url: img2, altText: `${titles[i]} — detail`, order: 1 },
            ],
          },
        },
      });
      postCreated++;

      // Shop the look: link up to 3 relevant products
      const picks = pool.filter((p) => p.id !== post.id).slice(i * 3, i * 3 + 3);
      for (const prod of picks) {
        await prisma.inspirationProduct.create({
          data: { inspirationPostId: post.id, productId: prod.id },
        });
        pinLinked++;
      }
    }
  }

  console.log(`✅ Pinterest: ${collCreated} collections, ${postCreated} posts, ${pinLinked} product links`);

  // ---------- Collections (product collections for homepage) ----------
  const collectionDefs = [
    { slug: 'festive-edit', name: 'Festive Edit', description: 'Celebration-ready fashion and gifting picks.', cat: 'womens-fashion' },
    { slug: 'street-style', name: 'Street Style', description: 'Everyday urban looks for men and women.', cat: 'mens-fashion' },
    { slug: 'home-refresh', name: 'Home Refresh', description: 'Decor and essentials to transform your space.', cat: 'home-kitchen' },
    { slug: 'tech-essentials', name: 'Tech Essentials', description: 'Gadgets and accessories for modern life.', cat: 'electronics' },
    { slug: 'beauty-bestsellers', name: 'Beauty Bestsellers', description: 'Skincare and makeup crowd favourites.', cat: 'beauty-personal-care' },
    { slug: 'footwear-faves', name: 'Footwear Faves', description: 'Sneakers, formals and sandals worth owning.', cat: 'footwear' },
  ];

  let colCreated = 0;
  for (const cd of collectionDefs) {
    let col = await prisma.collection.findUnique({ where: { slug: cd.slug } });
    if (!col) {
      col = await prisma.collection.create({
        data: { name: cd.name, slug: cd.slug, description: cd.description, isActive: true },
      });
      colCreated++;
    }
    // attach up to 8 products from the theme category
    const themeProducts = allProducts.filter((p) =>
      p.categories.some((pc) => pc.category.slug === cd.cat)
    ).slice(0, 8);
    for (let i = 0; i < themeProducts.length; i++) {
      const prod = themeProducts[i];
      const exists = await prisma.collectionProduct.findUnique({
        where: { collectionId_productId: { collectionId: col.id, productId: prod.id } },
      });
      if (!exists) {
        await prisma.collectionProduct.create({
          data: { collectionId: col.id, productId: prod.id, order: i },
        });
      }
    }
  }
  console.log(`✅ Collections: ${colCreated} created`);

  await prisma.$disconnect();
  console.log('Done.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
