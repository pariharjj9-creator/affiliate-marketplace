'use client';

import CrudPage from '@/components/admin/CrudPage';

type CollectionRow = {
  id: string;
  name: string;
  slug: string;
  posts?: unknown[] | null;
  isActive: boolean;
};

export default function PinterestCollectionsPage() {
  return (
    <CrudPage<CollectionRow>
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
