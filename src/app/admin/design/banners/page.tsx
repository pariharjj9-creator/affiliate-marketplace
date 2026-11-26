'use client';

import CrudPage from '@/components/admin/CrudPage';

export default function BannersPage() {
  return (
    <CrudPage
      title="Banners"
      endpoint="/api/admin/banners"
      createLabel="Add Banner"
      fields={[
        { name: 'name', label: 'Name', required: true },
        { name: 'image', label: 'Image', type: 'image', required: true },
        { name: 'mobileImage', label: 'Mobile Image', type: 'image' },
        { name: 'title', label: 'Title' },
        { name: 'subtitle', label: 'Subtitle', type: 'textarea' },
        { name: 'link', label: 'Link URL', type: 'url' },
        { name: 'location', label: 'Location', type: 'select', options: [
          { value: 'home-hero', label: 'Homepage Hero' },
          { value: 'hero', label: 'Hero' },
          { value: 'homepage', label: 'Homepage' },
          { value: 'promo', label: 'Promotional' },
        ]},
        { name: 'displayOrder', label: 'Display Order', type: 'number' },
        { name: 'isActive', label: 'Active', type: 'checkbox' },
      ]}
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'title', label: 'Title' },
        { key: 'location', label: 'Location' },
        { key: 'isActive', label: 'Active', render: (r) => (r.isActive ? 'Yes' : 'No') },
        { key: 'displayOrder', label: 'Order' },
      ]}
    />
  );
}
