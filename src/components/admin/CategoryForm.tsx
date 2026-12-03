'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import ImageUploader from './ImageUploader';
import AppImage from '@/components/AppImage';

interface CategoryRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  parentId: string | null;
  isActive: boolean;
  displayOrder: number;
  image: string | null;
  desktopBanner: string | null;
  mobileBanner: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  seoKeywords: string | null;
}

type CategoryFormData = Omit<CategoryRecord, 'id'>;

const EMPTY: CategoryFormData = {
  name: '', slug: '', description: '', parentId: '', isActive: true, displayOrder: 0,
  image: '', desktopBanner: '', mobileBanner: '', seoTitle: '', seoDescription: '', seoKeywords: '',
};

type ImageField = 'image' | 'desktopBanner' | 'mobileBanner';

export default function CategoryForm({ categoryId }: { categoryId?: string }) {
  const router = useRouter();
  const [form, setForm] = useState<CategoryFormData>(EMPTY);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/admin/categories').then((r) => r.json()).then(setCategories);
    if (categoryId) {
      fetch('/api/admin/categories').then((r) => r.json()).then((cats: CategoryRecord[]) => {
        const c = cats.find((x) => x.id === categoryId);
        if (c) setForm({ ...EMPTY, ...c });
      });
    }
  }, [categoryId]);

  const set = <K extends keyof CategoryFormData>(k: K, v: CategoryFormData[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true); setError('');
    const payload = { ...form, parentId: form.parentId || null };
    const res = await fetch(categoryId ? `/api/admin/categories/${categoryId}` : '/api/admin/categories', {
      method: categoryId ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) router.push('/admin/categories');
    else { const d = await res.json().catch(() => ({})); setError(d.error || 'Save failed'); setSaving(false); }
  };

  const imgField = (name: ImageField, label: string, folder = 'categories') => {
    const value = form[name] || '';
    return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="flex gap-2">
        <input type="url" value={value} onChange={(e) => set(name, e.target.value)} placeholder="Image URL" className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm" />
        {value && <AppImage src={value} alt="" className="h-10 w-10 rounded object-cover"  width={40} height={40} />}
      </div>
      <div className="mt-2"><ImageUploader folder={folder} onUploaded={(url) => set(name, url)} /></div>
    </div>
    );
  };

  return (
    <form onSubmit={save} className="max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/categories" className="p-2 text-gray-500 hover:text-gray-700"><ArrowLeft className="w-5 h-5" /></Link>
        <h1 className="text-2xl font-bold text-gray-900">{categoryId ? 'Edit Category' : 'New Category'}</h1>
      </div>
      {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
            <input required value={form.name} onChange={(e) => set('name', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Slug *</label>
            <input required value={form.slug} onChange={(e) => set('slug', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Parent Category</label>
            <select value={form.parentId || ''} onChange={(e) => set('parentId', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm">
              <option value="">None (top-level)</option>
              {categories.filter((c) => c.id !== categoryId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">Display Order</label>
            <input type="number" value={form.displayOrder} onChange={(e) => set('displayOrder', Number(e.target.value))} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
        </div>
        <div><label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea value={form.description || ''} onChange={(e) => set('description', e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
        {imgField('image', 'Category Image')}
        {imgField('desktopBanner', 'Desktop Banner')}
        {imgField('mobileBanner', 'Mobile Banner')}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div><label className="block text-sm font-medium text-gray-700 mb-1">SEO Title</label>
            <input value={form.seoTitle || ''} onChange={(e) => set('seoTitle', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">SEO Description</label>
            <input value={form.seoDescription || ''} onChange={(e) => set('seoDescription', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-1">SEO Keywords</label>
            <input value={form.seoKeywords || ''} onChange={(e) => set('seoKeywords', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" /></div>
        </div>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={!!form.isActive} onChange={(e) => set('isActive', e.target.checked)} className="accent-[#252525]" /> Active
        </label>
      </div>
      <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-3 bg-[#252525] text-white rounded-lg font-medium hover:bg-[#1C1C1C] disabled:opacity-50">
        <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Category'}
      </button>
    </form>
  );
}
