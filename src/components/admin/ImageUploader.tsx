'use client';

import { useRef, useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';

interface Props {
  folder?: string;
  onUploaded: (url: string) => void;
  label?: string;
}

export default function ImageUploader({ folder = 'media', onUploaded, label = 'Upload Image' }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const upload = async (file: File) => {
    setErr(''); setBusy(true);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', folder);
    try {
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) setErr(data.error || 'Upload failed');
      else onUploaded(data.url);
    } catch { setErr('Upload failed'); }
    setBusy(false);
  };

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) upload(f); }}
      className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center"
    >
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ''; }} />
      {busy ? (
        <Loader2 className="w-5 h-5 animate-spin mx-auto text-[#233D35]" />
      ) : (
        <button type="button" onClick={() => inputRef.current?.click()} className="flex items-center gap-2 text-sm text-[#233D35] font-medium mx-auto">
          <Upload className="w-4 h-4" /> {label}
        </button>
      )}
      <p className="text-xs text-gray-400 mt-1">JPG, PNG, WebP or GIF — max 5MB. Drag & drop supported.</p>
      {err && <p className="text-xs text-red-600 mt-1">{err}</p>}
    </div>
  );
}
