import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';

export default async function PinterestPageBuilder() {
  const page = await prisma.page.findUnique({ where: { slug: 'pinterest' } });
  if (!page) redirect('/admin/pages');
  redirect(`/admin/pages/${page.id}`);
}
