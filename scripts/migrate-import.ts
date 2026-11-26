import { PrismaClient } from '@prisma/client';
import fs from 'fs';

const prisma = new PrismaClient();
const data = JSON.parse(fs.readFileSync('prisma/export-sqlite.json', 'utf8'));

// Order respects FK dependencies. `skip`/`update` handled per model.
const ORDER: [string, string][] = [
  ['permission', 'permission'], ['role', 'role'], ['adminUser', 'adminUser'],
  ['platform', 'platform'],
  ['category', 'category'],           // parents before children handled below
  ['platformCategory', 'platformCategory'],
  ['pageTemplate', 'pageTemplate'], ['collection', 'collection'],
  ['inspirationCollection', 'inspirationCollection'], ['banner', 'banner'],
  ['mediaAsset', 'mediaAsset'], ['themeSettings', 'themeSettings'],
  ['themeRevision', 'themeRevision'], ['siteSettings', 'siteSettings'],
  ['navigationMenu', 'navigationMenu'], ['navigationItem', 'navigationItem'],
  ['footerSettings', 'footerSettings'], ['seoSettings', 'seoSettings'],
  ['affiliateLink', 'affiliateLink'], ['affiliateClick', 'affiliateClick'],
  ['contactEnquiry', 'contactEnquiry'], ['newsletterSubscriber', 'newsletterSubscriber'],
  ['redirect', 'redirect'], ['auditLog', 'auditLog'],
  ['page', 'page'], ['pageRevision', 'pageRevision'],
  ['product', 'product'], ['productImage', 'productImage'], ['productVariant', 'productVariant'],
  ['productCategory', 'productCategory'], ['collectionProduct', 'collectionProduct'],
  ['inspirationPost', 'inspirationPost'], ['inspirationImage', 'inspirationImage'],
  ['inspirationProduct', 'inspirationProduct'],
];

async function insert(model: string, rows: any[]) {
  if (!rows.length) return 0;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const delegate = (prisma as any)[model];
  let n = 0;
  for (const row of rows) {
    try {
      await delegate.upsert({ where: { id: row.id }, create: row, update: {} });
      n++;
    } catch (e: any) {
      console.error(`FAIL ${model} ${row.id}: ${e.message?.slice(0, 120)}`);
    }
  }
  return n;
}

async function main() {
  // categories: parents (parentId null) first, then children
  const cats = data.category || [];
  const parents = cats.filter((c: any) => !c.parentId);
  const children = cats.filter((c: any) => c.parentId);
  data.category = [...parents, ...children];

  for (const [key] of ORDER) {
    const rows = data[key] || [];
    const n = await insert(key, rows);
    console.log(key, n, '/', rows.length);
  }

  // Role <-> Permission m-n
  const roles = await prisma.role.findMany({ include: { permissions: true } });
  for (const r of roles) {
    const orig = (data.role || []).find((x: any) => x.id === r.id);
    void orig;
  }
  // permissions were exported without role links; re-link via role.permissions? not exported.
  // Instead: roles in sqlite had permissions connected; export didn't include. Re-grant all to Super Admin.
  const superAdmin = await prisma.role.findFirst({ where: { name: 'Super Admin' } });
  if (superAdmin) {
    const perms = await prisma.permission.findMany();
    await prisma.role.update({
      where: { id: superAdmin.id },
      data: { permissions: { set: perms.map((p) => ({ id: p.id })) } },
    });
    console.log('Re-granted all permissions to Super Admin');
  }

  await prisma.$disconnect();
  console.log('Import done');
}
main().catch((e) => { console.error(e); process.exit(1); });
