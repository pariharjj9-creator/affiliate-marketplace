'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import ImageUploader from '@/components/admin/ImageUploader';

export default function EditPlatformPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [form, setForm] = useState({
    name: '', slug: '', description: '', logo: '', affiliateUrl: '',
    isActive: true, displayOrder: 0, seoTitle: '', seoDescription: '', seoKeywords: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/platforms').then((r) => r.json()).then((list) => {
      const p = (Array.isArray(list) ? list : list.platforms || []).find((x: any) => x.id === id);
      if (p) setForm({ ...form, ...p });
      setLoading(false);
    });
  }, [id]);

  const set = (k: string, v: any) => setForm((f) => ({ ...f, [k]: v }));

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
              {form.logo && <img src={form.logo} alt="" className="h-10 w-10 rounded object-cover" />}
            </div>
            <div className="mt-2"><ImageUploader folder="platforms" onUploaded={(url) => set('logo', url)} label="Upload logo" /></div>
          </div>
          <div className="md:col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Affiliate URL</label>
            <input type="url" value={form.affiliateUrl || ''} onChange={(e) => set('affiliateUrl', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Display Order</label>
            <input type="number" value={form.displayOrder} onChange={(e) => set('displayOrder', Number(e.target.value))} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={!!form.isActive} onChange={(e) => set('isActive', e.target.checked)} className="accent-[#233D35]" /> Active
        </label>
      </div>
      <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-3 bg-[#233D35] text-white rounded-lg font-medium hover:bg-[#1a2e27] disabled:opacity-50">
        <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Platform'}
      </button>
    </form>
  );
}
