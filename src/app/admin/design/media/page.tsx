'use client';

import { useEffect, useState } from 'react';
import CrudPage from '@/components/admin/CrudPage';

type MediaRow = {
  id: string;
  name: string;
  url: string;
  type: string;
  altText: string | null;
  folder: string | null;
};

export default function MediaPage() {
  const [folders, setFolders] = useState<string[]>([]);

  useEffect(() => {
    fetch('/api/admin/media').then((r) => r.json()).then((assets: { folder?: string | null }[]) => {
      setFolders(Array.from(new Set(assets.map((a) => a.folder).filter((f): f is string => Boolean(f)))));
    });
  }, []);

  return (
    <div>
      <CrudPage<MediaRow>
        title="Media Library"
        endpoint="/api/admin/media"
        createLabel="Add Media URL"
        fields={[
          { name: 'name', label: 'Name', required: true },
          { name: 'url', label: 'File URL', type: 'url', required: true },
          { name: 'type', label: 'Type', type: 'select', options: [
            { value: 'image', label: 'Image' }, { value: 'video', label: 'Video' }, { value: 'document', label: 'Document' },
          ]},
          { name: 'altText', label: 'Alt Text' },
          { name: 'folder', label: 'Folder', type: 'select', options: folders.map((f) => ({ value: f, label: f })) },
        ]}
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'type', label: 'Type' },
          { key: 'folder', label: 'Folder', render: (r) => r.folder || '—' },
          { key: 'url', label: 'URL', render: (r) => <a href={r.url} target="_blank" rel="noreferrer" className="text-[#252525] hover:underline truncate block max-w-[200px]">{r.url}</a> },
        ]}
      />
      <p className="mt-4 text-xs text-gray-500">
        Note: direct file uploads require Cloudinary credentials. For now, register externally hosted or local (/demo/...) asset URLs here.
      </p>
    </div>
  );
}
