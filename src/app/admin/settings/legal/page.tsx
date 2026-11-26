'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import CrudPage from '@/components/admin/CrudPage';

const LEGAL_SLUGS = ['privacy-policy', 'terms', 'affiliate-disclosure', 'disclaimer'];

export default function LegalPage() {
  const [pages, setPages] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/admin/pages').then((r) => r.json()).then((data) => {
      const list = Array.isArray(data) ? data : data.pages || [];
      setPages(list.filter((p: any) => LEGAL_SLUGS.includes(p.slug)));
    });
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Legal Pages</h1>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr><th className="text-left px-4 py-3 font-semibold text-gray-600">Page</th><th className="text-left px-4 py-3 font-semibold text-gray-600">Slug</th><th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th><th className="px-4 py-3"></th></tr>
          </thead>
          <tbody className="divide-y">
            {pages.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 text-gray-700">{p.name || p.title}</td>
                <td className="px-4 py-3 text-gray-500">/{p.slug}</td>
                <td className="px-4 py-3">{p.status}</td>
                <td className="px-4 py-3"><Link href={`/admin/pages/${p.id}`} className="text-[#233D35] font-medium hover:underline">Edit</Link></td>
              </tr>
            ))}
            {pages.length === 0 && <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-500">No legal pages found</td></tr>}
          </tbody>
        </table>
      </div>
      <h2 className="text-lg font-semibold text-gray-900 mb-3">Contact Enquiries</h2>
      <CrudPage
        title="Enquiries"
        endpoint="/api/admin/enquiries"
        fields={[{ name: 'isRead', label: 'Mark as read', type: 'checkbox' }]}
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'email', label: 'Email' },
          { key: 'subject', label: 'Subject' },
          { key: 'isRead', label: 'Read', render: (r) => (r.isRead ? 'Yes' : 'No') },
        ]}
      />
    </div>
  );
}
