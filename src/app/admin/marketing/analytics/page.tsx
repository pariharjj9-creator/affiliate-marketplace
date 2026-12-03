'use client';

import { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts';

const EVENT_LABELS: Record<string, string> = {
  page_view: 'Page Views',
  product_view: 'Product Views',
  affiliate_click: 'Affiliate Clicks',
  pin_view: 'Pin Views',
  pin_save: 'Pin Saves',
  pin_share: 'Pin Shares',
  hotspot_click: 'Hotspot Clicks',
  search: 'Searches',
};

interface AnalyticsData {
  products: number;
  published: number;
  platforms: number;
  categories: number;
  posts: number;
  clicks: number;
  enquiries: number;
  subscribers: number;
  days: number;
  eventCounts?: Record<string, number>;
  daily?: { date: string; views: number; clicks: number; pinEvents: number }[];
  topProductsByClicks?: { product?: { name?: string | null } | null; count: number }[];
  topPins?: { pin?: { title?: string | null } | null; count: number }[];
  platformClicks?: { platform: string; count: number }[];
  topSearchTerms?: { query: string; count: number }[];
}

export default function AnalyticsPage() {
  const [d, setD] = useState<AnalyticsData | null>(null);
  const [days, setDays] = useState(30);

  useEffect(() => {
    fetch(`/api/admin/analytics?days=${days}`).then((r) => r.json()).then(setD);
  }, [days]);

  if (!d) return <p className="text-gray-500">Loading...</p>;

  const cards: [string, React.ReactNode, string?][] = [
    ['Products', d.products, 'published: ' + d.published],
    ['Platforms', d.platforms],
    ['Categories', d.categories],
    ['Pinterest Posts', d.posts],
    ['Affiliate Clicks', d.clicks],
    ['Contact Enquiries', d.enquiries],
    ['Newsletter Subscribers', d.subscribers],
  ];

  const ec = d.eventCounts || {};
  const eventCards: [string, number][] = Object.entries(EVENT_LABELS).map(([k, label]) => [label, ec[k] || 0]);

  const exportCsv = () => {
    const rows: (string | number)[][] = [['Date', 'Views', 'Affiliate Clicks', 'Pin Events']];
    for (const day of d.daily || []) rows.push([day.date, day.views, day.clicks, day.pinEvents]);
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `analytics-${days}d.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <div className="flex items-center gap-2">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value={7}>Last 7 days</option>
            <option value={30}>Last 30 days</option>
            <option value={90}>Last 90 days</option>
          </select>
          <button onClick={exportCsv} className="px-4 py-2 bg-[#252525] text-white text-sm rounded-lg hover:bg-[#1C1C1C]">
            Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {cards.map(([label, value, sub]) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-5">
            <p className="text-3xl font-bold text-[#252525]">{value}</p>
            <p className="text-sm text-gray-500 mt-1">{label}{sub ? ` · ${sub}` : ''}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {eventCards.map(([label, value]) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-4">
            <p className="text-2xl font-bold text-[#252525]">{value}</p>
            <p className="text-xs text-gray-500 mt-1">{label} ({d.days}d)</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-8">
        <h2 className="font-semibold text-gray-900 mb-4">Activity — last {d.days} days</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={d.daily || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="date" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip />
              <Line type="monotone" dataKey="views" stroke="#252525" strokeWidth={2} dot={false} name="Views" />
              <Line type="monotone" dataKey="clicks" stroke="#C5A88D" strokeWidth={2} dot={false} name="Affiliate Clicks" />
              <Line type="monotone" dataKey="pinEvents" stroke="#E60023" strokeWidth={2} dot={false} name="Pin Events" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Top Products by Affiliate Clicks</h2>
          {d.topProductsByClicks?.length ? (
            <table className="w-full text-sm">
              <thead><tr className="text-left text-gray-500 border-b"><th className="py-2">Product</th><th className="py-2">Clicks</th></tr></thead>
              <tbody>
                {d.topProductsByClicks.map((t, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-2 text-gray-700">{t.product?.name || 'Unknown'}</td>
                    <td className="py-2 font-medium">{t.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="text-gray-500 text-sm">No tracked clicks yet.</p>}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Top Pins (views + saves + shares)</h2>
          {d.topPins?.length ? (
            <table className="w-full text-sm">
              <thead><tr className="text-left text-gray-500 border-b"><th className="py-2">Pin</th><th className="py-2">Events</th></tr></thead>
              <tbody>
                {d.topPins.map((t, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-2 text-gray-700">{t.pin?.title || 'Unknown'}</td>
                    <td className="py-2 font-medium">{t.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="text-gray-500 text-sm">No pin events yet.</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Clicks by Platform</h2>
          {d.platformClicks?.length ? (
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={d.platformClicks}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                  <XAxis dataKey="platform" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#C5A88D" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : <p className="text-gray-500 text-sm">No platform click data yet.</p>}
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Top Search Terms</h2>
          {d.topSearchTerms?.length ? (
            <table className="w-full text-sm">
              <thead><tr className="text-left text-gray-500 border-b"><th className="py-2">Query</th><th className="py-2">Searches</th></tr></thead>
              <tbody>
                {d.topSearchTerms.map((t, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-2 text-gray-700">{t.query}</td>
                    <td className="py-2 font-medium">{t.count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="text-gray-500 text-sm">No search data yet.</p>}
        </div>
      </div>
    </div>
  );
}
