'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import ImageUploader from '@/components/admin/ImageUploader';
import AppImage from '@/components/AppImage';

interface PlatformRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logo: string | null;
  affiliateUrl: string | null;
  isActive: boolean;
  displayOrder: number;
  seoTitle: string | null;
  seoDescription: string | null;
  seoKeywords: string | null;
}

type PlatformForm = {
  name: string;
  slug: string;
  description: string;
  logo: string;
  affiliateUrl: string;
  isActive: boolean;
  displayOrder: number;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
};

const EMPTY_FORM: PlatformForm = {
  name: '', slug: '', description: '', logo: '', affiliateUrl: '',
  isActive: true, displayOrder: 0, seoTitle: '', seoDescription: '', seoKeywords: '',
};

export default function EditPlatformPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [form, setForm] = useState<PlatformForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/platforms').then((r) => r.json()).then((list: PlatformRecord[] | { platforms: PlatformRecord[] }) => {
      const items = Array.isArray(list) ? list : list.platforms || [];
      const p = items.find((x) => x.id === id);
      if (p) {
        setForm({
          name: p.name || '',
          slug: p.slug || '',
          description: p.description || '',
          logo: p.logo || '',
          affiliateUrl: p.affiliateUrl || '',
          isActive: p.isActive ?? true,
          displayOrder: p.displayOrder ?? 0,
          seoTitle: p.seoTitle || '',
          seoDescription: p.seoDescription || '',
          seoKeywords: p.seoKeywords || '',
        });
      }
      setLoading(false);
    });
  }, [id]);

  const set = <K extends keyof PlatformForm>(k: K, v: PlatformForm[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    const res = await fetch(`/api/admin/platforms/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) router.push('/admin/platforms');
    else { const d = await res.json().catch(() => ({})); setError(d.error || 'Save failed'); setSaving(false); }
  };

  if (loading) return <div className="p-8 text-gray-500">Loading...</div>;

  return (
    <form onSubmit={save} className="max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/platforms" className="p-2 text-gray-500 hover:text-gray-700"><ArrowLeft className="w-5 h-5" /></Link>
        <h1 className="text-2xl font-bold text-gray-900">Edit Platform</h1>
      </div>
      {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input required value={form.name} onChange={(e) => set('name', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Slug *</label>
            <input required value={form.slug} onChange={(e) => set('slug', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
          <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
          <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Logo</label>
            <div className="flex gap-2 items-center">
              <input type="url" value={form.logo} onChange={(e) => set('logo', e.target.value)} placeholder="Logo URL" className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              {form.logo && <AppImage src={form.logo} alt="" className="h-10 w-10 rounded object-cover"  width={40} height={40} />}
            </div>
            <div className="mt-2"><ImageUploader folder="platforms" onUploaded={(url) => set('logo', url)} label="Upload logo" /></div>
          </div>
          <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Affiliate URL</label>
            <input type="url" value={form.affiliateUrl || ''} onChange={(e) => set('affiliateUrl', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Display Order</label>
            <input type="number" value={form.displayOrder} onChange={(e) => set('displayOrder', Number(e.target.value))} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={!!form.isActive} onChange={(e) => set('isActive', e.target.checked)} className="accent-[#252525]" /> Active
        </label>
      </div>
      <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-3 bg-[#252525] text-white rounded-lg font-medium hover:bg-[#1C1C1C] disabled:opacity-50">
        <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Platform'}
      </button>
    </form>
  );
}
