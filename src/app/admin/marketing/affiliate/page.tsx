'use client';

import CrudPage from '@/components/admin/CrudPage';

type AffiliateRow = {
  id: string;
  platform: string;
  url: string;
  trackingId: string | null;
  isActive: boolean;
};

export default function AffiliatePage() {
  return (
    <CrudPage<AffiliateRow>
      title="Affiliate Links"
      endpoint="/api/admin/affiliate"
      createLabel="Add Link"
      fields={[
        { name: 'platform', label: 'Platform', required: true },
        { name: 'url', label: 'Affiliate URL', type: 'url', required: true },
        { name: 'trackingId', label: 'Tracking ID' },
        { name: 'isActive', label: 'Active', type: 'checkbox' },
      ]}
      columns={[
        { key: 'platform', label: 'Platform' },
        { key: 'url', label: 'URL', render: (r) => <a href={r.url} target="_blank" rel="noreferrer" className="text-[#252525] hover:underline truncate block max-w-[260px]">{r.url}</a> },
        { key: 'trackingId', label: 'Tracking ID' },
        { key: 'isActive', label: 'Active', render: (r) => (r.isActive ? 'Yes' : 'No') },
      ]}
    />
  );
}
