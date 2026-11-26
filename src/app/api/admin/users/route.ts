import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/adminAuth';

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const users = await prisma.adminUser.findMany({
    select: { id: true, email: true, name: true, isActive: true, lastLogin: true, createdAt: true, role: { select: { name: true } } },
    orderBy: { createdAt: 'asc' },
  });
  return NextResponse.json(users);
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { email, name, password, roleId } = await req.json();
  if (!email || !password || !roleId) {
    return NextResponse.json({ error: 'Email, password and role are required' }, { status: 400 });
  }
  const role = await prisma.role.findUnique({ where: { id: roleId } });
  if (!role) return NextResponse.json({ error: 'Invalid role' }, { status: 400 });
  const exists = await prisma.adminUser.findUnique({ where: { email } });
  if (exists) return NextResponse.json({ error: 'Email already exists' }, { status: 400 });
  const user = await prisma.adminUser.create({
    data: { email, name: name || email, password: await bcrypt.hash(password, 10), roleId },
    select: { id: true, email: true, name: true },
  });
  return NextResponse.json(user, { status: 201 });
}
