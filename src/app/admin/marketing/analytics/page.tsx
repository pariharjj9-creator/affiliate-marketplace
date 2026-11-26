'use client';

import { useEffect, useState } from 'react';

export default function AnalyticsPage() {
  const [d, setD] = useState<any>(null);

  useEffect(() => {
    fetch('/api/admin/analytics').then((r) => r.json()).then(setD);
  }, []);

  if (!d) return <p className="text-gray-500">Loading...</p>;

  const cards = [
    ['Products', d.products, 'published: ' + d.published],
    ['Platforms', d.platforms],
    ['Categories', d.categories],
    ['Pinterest Posts', d.posts],
    ['Affiliate Clicks', d.clicks],
    ['Contact Enquiries', d.enquiries],
    ['Newsletter Subscribers', d.subscribers],
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Analytics</h1>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {cards.map(([label, value, sub]: any) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-3xl font-bold text-[#233D35]">{value}</p>
            <p className="text-sm text-gray-500 mt-1">{label}{sub ? ` · ${sub}` : ''}</p>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Top Clicked Products</h2>
        {d.topClicked?.length ? (
          <table className="w-full text-sm">
            <thead><tr className="text-left text-gray-500 border-b"><th className="py-2">Product</th><th className="py-2">Clicks</th></tr></thead>
            <tbody>
              {d.topClicked.map((t: any, i: number) => (
                <tr key={i} className="border-b last:border-0">
                  <td className="py-2 text-gray-700">{t.product?.name || 'Unknown'}</td>
                  <td className="py-2 font-medium">{t.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <p className="text-gray-500 text-sm">No click data yet.</p>}
      </div>
    </div>
  );
}
