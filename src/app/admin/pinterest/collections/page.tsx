'use client';

import { useEffect, useState } from 'react';
import CrudPage from '@/components/admin/CrudPage';

export default function PinterestCollectionsPage() {
  const [posts, setPosts] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/admin/pinterest').then((r) => r.json()).then((data) => {
      setPosts(Array.isArray(data) ? data : data.posts || []);
    });
  }, []);

  return (
    <CrudPage
      title="Pinterest Collections"
      endpoint="/api/admin/pinterest/collections"
      createLabel="Add Collection"
      fields={[
        { name: 'name', label: 'Name', required: true },
        { name: 'slug', label: 'Slug', required: true },
        { name: 'description', label: 'Description', type: 'textarea' },
        { name: 'image', label: 'Cover Image', type: 'image' },
        { name: 'displayOrder', label: 'Display Order', type: 'number' },
        { name: 'isActive', label: 'Active', type: 'checkbox' },
      ]}
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'slug', label: 'Slug' },
        { key: 'posts', label: 'Posts', render: (r) => r.posts?.length ?? 0 },
        { key: 'isActive', label: 'Active', render: (r) => (r.isActive ? 'Yes' : 'No') },
      ]}
    />
  );
}
