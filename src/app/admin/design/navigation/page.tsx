'use client';

import { useEffect, useState } from 'react';
import { Plus, Trash2, Save } from 'lucide-react';

interface NavItem { id?: string; label: string; link: string; order: number; isNewTab: boolean }
interface Menu { id: string; name: string; location: string; items: NavItem[] }

export default function NavigationPage() {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [activeMenu, setActiveMenu] = useState<string>('');
  const [items, setItems] = useState<NavItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    fetch('/api/admin/navigation').then((r) => r.json()).then((data) => {
      setMenus(data);
      if (data.length) {
        setActiveMenu(data[0].id);
        setItems(data[0].items.map((i: NavItem) => ({ label: i.label, link: i.link, order: i.order, isNewTab: i.isNewTab })));
      }
    });
  }, []);

  const selectMenu = (m: Menu) => {
    setActiveMenu(m.id);
    setItems(m.items.map((i) => ({ label: i.label, link: i.link, order: i.order, isNewTab: i.isNewTab })));
  };

  const update = (i: number, patch: Partial<NavItem>) => {
    setItems((prev) => prev.map((it, idx) => (idx === i ? { ...it, ...patch } : it)));
  };

  const save = async () => {
    setSaving(true);
    setMsg('');
    const res = await fetch('/api/admin/navigation', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ menuId: activeMenu, items }),
    });
    setMsg(res.ok ? 'Saved' : 'Save failed');
    setSaving(false);
    setTimeout(() => setMsg(''), 2000);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Navigation</h1>
        <button onClick={save} disabled={saving} className="flex items-center gap-2 px-4 py-2 bg-[#252525] text-white rounded-lg text-sm font-medium disabled:opacity-50">
          <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Menu'}
        </button>
      </div>
      {msg && <p className="mb-4 text-sm text-green-700">{msg}</p>}

      <div className="flex gap-2 mb-6">
        {menus.map((m) => (
          <button
            key={m.id}
            onClick={() => selectMenu(m)}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${activeMenu === m.id ? 'bg-[#252525] text-white' : 'bg-white border border-gray-200 text-gray-600'}`}
          >
            {m.name}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="space-y-3">
          {items.map((it, i) => (
            <div key={i} className="flex items-center gap-3">
              <span className="w-8 text-sm text-gray-400">{i + 1}</span>
              <input value={it.label} onChange={(e) => update(i, { label: e.target.value })} placeholder="Label" className="w-40 px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              <input value={it.link} onChange={(e) => update(i, { link: e.target.value })} placeholder="/link" className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm" />
              <label className="flex items-center gap-1 text-xs text-gray-500 whitespace-nowrap">
                <input type="checkbox" checked={it.isNewTab} onChange={(e) => update(i, { isNewTab: e.target.checked })} className="accent-[#252525]" /> New tab
              </label>
              <button onClick={() => setItems((p) => p.filter((_, idx) => idx !== i))} className="p-2 text-gray-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
        <button onClick={() => setItems((p) => [...p, { label: '', link: '/', order: p.length, isNewTab: false }])} className="mt-4 flex items-center gap-2 text-sm text-[#252525] font-medium">
          <Plus className="w-4 h-4" /> Add Item
        </button>
      </div>
    </div>
  );
}
