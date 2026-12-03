'use client';

import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import ImageUploader from '@/components/admin/ImageUploader';

const FIELDS: { section: 'site' | 'footer'; name: string; label: string; type?: string }[] = [
  { section: 'site', name: 'websiteName', label: 'Website Name' },
  { section: 'site', name: 'websiteTagline', label: 'Tagline' },
  { section: 'site', name: 'logo', label: 'Logo URL', type: 'url' },
  { section: 'site', name: 'favicon', label: 'Favicon URL', type: 'url' },
  { section: 'site', name: 'contactEmail', label: 'Contact Email', type: 'email' },
  { section: 'site', name: 'contactPhone', label: 'Contact Phone' },
  { section: 'site', name: 'facebookUrl', label: 'Facebook URL', type: 'url' },
  { section: 'site', name: 'instagramUrl', label: 'Instagram URL', type: 'url' },
  { section: 'site', name: 'pinterestUrl', label: 'Pinterest URL', type: 'url' },
  { section: 'site', name: 'youtubeUrl', label: 'YouTube URL', type: 'url' },
  { section: 'site', name: 'twitterUrl', label: 'Twitter/X URL', type: 'url' },
  { section: 'site', name: 'affiliateDisclosure', label: 'Affiliate Disclosure', type: 'textarea' },
  { section: 'site', name: 'announcementText', label: 'Announcement Bar Text' },
  { section: 'site', name: 'announcementLink', label: 'Announcement Link', type: 'url' },
  { section: 'site', name: 'showAnnouncement', label: 'Show Announcement Bar', type: 'checkbox' },
  { section: 'site', name: 'showNewsletter', label: 'Show Newsletter', type: 'checkbox' },
  { section: 'site', name: 'maintenanceMode', label: 'Maintenance Mode', type: 'checkbox' },
  { section: 'footer', name: 'description', label: 'Footer Description', type: 'textarea' },
];

type SettingsMap = Record<string, unknown>;

export default function HeaderFooterPage() {
  const [site, setSite] = useState<SettingsMap>({});
  const [footer, setFooter] = useState<SettingsMap>({});
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch('/api/admin/site').then((r) => r.json()).then((d) => {
      setSite(d.site || {});
      setFooter(d.footer || {});
    });
  }, []);

  const set = (section: 'site' | 'footer', k: string, v: unknown) => {
    if (section === 'site') setSite((s) => ({ ...s, [k]: v }));
    else setFooter((s) => ({ ...s, [k]: v }));
  };

  const save = async () => {
    setSaving(true);
    setMsg('');
    const res = await fetch('/api/admin/site', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ site, footer }),
    });
    setMsg(res.ok ? 'Saved' : 'Save failed');
    setSaving(false);
    setTimeout(() => setMsg(''), 2000);
  };

  const input = (section: 'site' | 'footer', name: string, label: string, type?: string) => {
    const raw = section === 'site' ? site[name] : footer[name];
    const val = raw == null ? '' : typeof raw === 'object' ? '' : String(raw);
    const setV = (v: string | boolean) => set(section, name, v);
    return (
      <div key={name}>
        <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
        {type === 'textarea' ? (
          <textarea value={val} onChange={(e) => setV(e.target.value)} rows={3} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
        ) : type === 'checkbox' ? (
          <input type="checkbox" checked={!!raw} onChange={(e) => setV(e.target.checked)} className="w-4 h-4 accent-[#252525]" />
        ) : (
          <>
            <input type={type || 'text'} value={val} onChange={(e) => setV(e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm" />
            {(name === 'logo' || name === 'favicon') && (
              <div className="mt-2"><ImageUploader folder="branding" onUploaded={(url) => setV(url)} label={`Upload ${label.toLowerCase()}`} /></div>
            )}
          </>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Header & Footer Settings</h1>
        <button onClick={save} disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-[#252525] text-white rounded-lg text-sm font-medium disabled:opacity-50">
          <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save'}
        </button>
      </div>
      {msg && <p className="mb-4 text-sm text-green-700">{msg}</p>}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-4">
        {FIELDS.map((f) => input(f.section, f.name, f.label, f.type))}
      </div>
    </div>
  );
}
