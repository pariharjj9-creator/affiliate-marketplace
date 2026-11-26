import { PrismaClient } from '@prisma/client';
import fs from 'fs';

const prisma = new PrismaClient();

const MODELS = [
  'permission', 'role', 'adminUser', 'platform', 'category', 'platformCategory',
  'pageTemplate', 'collection', 'inspirationCollection', 'banner', 'mediaAsset',
  'themeSettings', 'themeRevision', 'siteSettings', 'navigationMenu', 'navigationItem',
  'footerSettings', 'seoSettings', 'affiliateLink', 'affiliateClick',
  'contactEnquiry', 'newsletterSubscriber', 'redirect', 'auditLog',
  'page', 'pageRevision', 'product', 'productImage', 'productVariant',
  'productCategory', 'collectionProduct', 'inspirationPost', 'inspirationImage',
  'inspirationProduct',
] as const;

async function main() {
  const out: Record<string, any[]> = {};
  for (const m of MODELS) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rows = await (prisma as any)[m].findMany();
    out[m] = rows;
    console.log(m, rows.length);
  }
  fs.writeFileSync('prisma/export-sqlite.json', JSON.stringify(out));
  console.log('Exported to prisma/export-sqlite.json');
  await prisma.$disconnect();
}
main().catch((e) => { console.error(e); process.exit(1); });
