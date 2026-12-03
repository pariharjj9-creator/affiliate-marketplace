import { NextRequest, NextResponse } from 'next/server';
import { uploadImage } from '@/lib/cloudinary';
import { requireAdmin } from '@/lib/adminAuth';

const ALLOWED_FOLDERS = new Set([
  'products', 'categories', 'platforms', 'banners', 'pinterest', 'branding', 'media',
]);
const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

export async function POST(req: NextRequest) {
  if (!(await requireAdmin())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
    return NextResponse.json({ error: 'Cloudinary not configured' }, { status: 503 });
  }
  const form = await req.formData();
  const file = form.get('file') as File | null;
  const folder = String(form.get('folder') || 'media');
  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 });
  if (!ALLOWED_TYPES.has(file.type)) return NextResponse.json({ error: 'Invalid file type' }, { status: 400 });
  if (file.size > MAX_SIZE) return NextResponse.json({ error: 'File too large (max 5MB)' }, { status: 400 });
  if (!ALLOWED_FOLDERS.has(folder)) return NextResponse.json({ error: 'Invalid folder' }, { status: 400 });
  try {
    const result = await uploadImage(file, `affiliate-marketplace/${folder}`);
    return NextResponse.json({ url: result?.secure_url, publicId: result?.public_id });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Upload failed' }, { status: 500 });
  }
}
