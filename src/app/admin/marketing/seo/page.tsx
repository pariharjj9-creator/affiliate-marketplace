'use client';

import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';

type SeoForm = Record<string, unknown>;

export default function SeoPage() {
  const [form, setForm] = useState<SeoForm>({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch('/api/admin/seo').then((r) => r.json()).then(setForm);
  }, []);

  const save = async () => {
    setSaving(true);
    const res = await fetch('/api/admin/seo', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setMsg(res.ok ? 'Saved' : 'Save failed');
    setSaving(false);
    setTimeout(() => setMsg(''), 2000);
  };

  const field = (name: string, label: string, type = 'text') => {
    const raw = form[name];
    const val = raw == null ? '' : typeof raw === 'object' ? '' : String(raw);
    return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {type === 'textarea' ? (
        <textarea value={val} onChange={(e) => setForm({ ...form, [name]: e.target.value })} rows={5} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm font-mono" />
      ) : (
        <input type={type} value={val} onChange={(e) => setForm({ ...form, [name]: e.target.value })} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
      )}
    </div>
    );
  };

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">SEO Settings</h1>
        <button onClick={save} disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-[#252525] text-white rounded-lg text-sm font-medium disabled:opacity-50">
          <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
      {msg && <p className="mb-4 text-sm text-green-700">{msg}</p>}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
        {field('googleAnalyticsId', 'Google Analytics ID')}
        {field('googleSearchConsole', 'Google Search Console Verification')}
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <input type="checkbox" checked={!!form.sitemapEnabled} onChange={(e) => setForm({ ...form, sitemapEnabled: e.target.checked })} className="accent-[#252525]" />
          Sitemap enabled
        </label>
        {field('robotsTxt', 'Custom robots.txt', 'textarea')}
      </div>
    </div>
  );
}
