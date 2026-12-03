'use client';

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import ImageUploader from './ImageUploader';
import AppImage from '@/components/AppImage';

export interface FieldDef {
  name: string;
  label: string;
  type?: 'text' | 'textarea' | 'number' | 'checkbox' | 'select' | 'url' | 'image';
  options?: { value: string; label: string }[];
  required?: boolean;
}

export type CrudRow = { id: string } & Record<string, unknown>;

interface CrudPageProps<T extends CrudRow> {
  title: string;
  endpoint: string;
  fields: FieldDef[];
  columns: { key: string; label: string; render?: (row: T) => React.ReactNode }[];
  dataKey?: string;
  createLabel?: string;
}

const inputValue = (v: unknown): string => {
  if (v == null) return '';
  if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') return String(v);
  return '';
};

export default function CrudPage<T extends CrudRow = CrudRow>({ title, endpoint, fields, columns, dataKey, createLabel = 'Add New' }: CrudPageProps<T>) {
  const [rows, setRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<T | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Record<string, unknown>>({});
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetch(endpoint);
      const data = await res.json();
      setRows(dataKey ? data[dataKey] || [] : Array.isArray(data) ? data : []);
    } catch {
      setError('Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint]);

  const openCreate = () => {
    setEditing(null);
    const init: Record<string, unknown> = {};
    fields.forEach((f) => (init[f.name] = f.type === 'checkbox' ? true : ''));
    setForm(init);
    setShowForm(true);
    setError('');
  };

  const openEdit = (row: T) => {
    setEditing(row);
    setForm({ ...row });
    setShowForm(true);
    setError('');
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const payload: Record<string, unknown> = {};
    fields.forEach((f) => {
      let v = form[f.name];
      if (f.type === 'checkbox') v = !!v;
      if (f.type === 'number' && v !== '' && v != null) v = Number(v);
      payload[f.name] = v;
    });
    try {
      const res = await fetch(editing ? `${endpoint}/${editing.id}` : endpoint, {
        method: editing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        setError(d.error || 'Save failed');
        return;
      }
      setShowForm(false);
      load();
    } catch {
      setError('Save failed');
    }
  };

  const remove = async (id: string) => {
    if (!confirm('Delete this item?')) return;
    await fetch(`${endpoint}/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2 bg-[#252525] text-white rounded-lg hover:bg-[#1C1C1C] text-sm font-medium"
        >
          <Plus className="w-4 h-4" /> {createLabel}
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              {columns.map((c) => (
                <th key={c.key} className="text-left px-4 py-3 font-semibold text-gray-600">{c.label}</th>
              ))}
              <th className="px-4 py-3 w-24"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan={columns.length + 1} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={columns.length + 1} className="px-4 py-8 text-center text-gray-500">No items yet</td></tr>
            ) : (
              rows.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50">
                  {columns.map((c) => (
                    <td key={c.key} className="px-4 py-3 text-gray-700">
                      {c.render ? c.render(row) : String(row[c.key] ?? '—')}
                    </td>
                  ))}
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(row)} className="p-1.5 text-gray-500 hover:text-[#252525]"><Pencil className="w-4 h-4" /></button>
                      <button onClick={() => remove(row.id)} className="p-1.5 text-gray-500 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="text-lg font-bold text-gray-900">{editing ? 'Edit' : 'Create'} {title.replace(/s$/, '')}</h2>
              <button onClick={() => setShowForm(false)} className="p-1.5 text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={save} className="p-6 space-y-4">
              {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
              {fields.map((f) => {
                const fv = form[f.name];
                const fvStr = typeof fv === 'string' ? fv : '';
                return (
                <div key={f.name}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{f.label}</label>
                  {f.type === 'image' ? (
                    <div className="space-y-2">
                      <input
                        type="url"
                        value={inputValue(fv)}
                        onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                        placeholder="Or paste image URL"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                      />
                      {fvStr && (
                        <AppImage src={fvStr} alt="preview" className="h-20 rounded-lg object-cover"  width={320} height={80} />
                      )}
                      <ImageUploader folder="media" onUploaded={(url) => setForm({ ...form, [f.name]: url })} />
                    </div>
                  ) : f.type === 'textarea' ? (
                    <textarea
                      value={inputValue(fv)}
                      onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#252525] focus:border-transparent"
                    />
                  ) : f.type === 'select' ? (
                    <select
                      value={inputValue(fv)}
                      onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    >
                      <option value="">Select...</option>
                      {f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  ) : f.type === 'checkbox' ? (
                    <input
                      type="checkbox"
                      checked={!!fv}
                      onChange={(e) => setForm({ ...form, [f.name]: e.target.checked })}
                      className="w-4 h-4 accent-[#252525]"
                    />
                  ) : (
                    <input
                      type={f.type === 'number' ? 'number' : f.type === 'url' ? 'url' : 'text'}
                      value={inputValue(fv)}
                      onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
                      required={f.required}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#252525] focus:border-transparent"
                    />
                  )}
                </div>
                );
              })}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-600">Cancel</button>
                <button type="submit" className="flex-1 px-4 py-2 bg-[#252525] text-white rounded-lg text-sm font-medium hover:bg-[#1C1C1C]">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
