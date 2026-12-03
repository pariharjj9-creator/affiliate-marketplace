import { NextRequest, NextResponse } from 'next/server';
import type { Prisma } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await ctx.params;
  const b = await req.json();
  const data: Prisma.AdminUserUncheckedUpdateInput = {};
  if (b.name !== undefined) data.name = b.name;
  if (b.isActive !== undefined) data.isActive = b.isActive;
  if (b.roleId) data.roleId = b.roleId;
  if (b.password) data.password = await bcrypt.hash(b.password, 10);
  const user = await prisma.adminUser.update({ where: { id }, data, select: { id: true, email: true, name: true, isActive: true } });
  return NextResponse.json(user);
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await ctx.params;
  const session = await requireAdmin();
  if ((session?.user as { id?: string })?.id === id) {
    return NextResponse.json({ error: 'Cannot delete your own account' }, { status: 400 });
  }
  await prisma.adminUser.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
