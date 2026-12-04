'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Gift } from 'lucide-react';

const BUDGETS = [
  { label: 'Under ₹199', max: 199 },
  { label: 'Under ₹299', max: 299 },
  { label: 'Under ₹499', max: 499 },
  { label: 'Under ₹999', max: 999 },
  { label: 'Under ₹1,999', max: 1999 },
  { label: 'Under ₹4,999', max: 4999 },
  { label: 'Any budget', max: '' },
];

const OCCASIONS: Record<string, { label: string; queries: string[] }> = {
  birthday: { label: 'Birthday', queries: ['gift', 'birthday'] },
  anniversary: { label: 'Anniversary', queries: ['anniversary', 'couple'] },
  wedding: { label: 'Wedding', queries: ['wedding', 'gift'] },
  festival: { label: 'Festivals', queries: ['festive', 'diwali'] },
  valentine: { label: 'Valentine\u2019s', queries: ['valentine', 'rose'] },
};

const RECIPIENTS = ['Partner', 'Friend', 'Family', 'Self', 'Kids'];
const CATEGORIES = ['Fashion', 'Electronics', 'Beauty', 'Home & Living', 'Footwear', 'Accessories'];

export default function GiftFinderClient() {
  const router = useRouter();
  const [budget, setBudget] = useState('');
  const [occasion, setOccasion] = useState('');
  const [recipient, setRecipient] = useState('');
  const [category, setCategory] = useState('');

  const findGifts = () => {
    const params = new URLSearchParams();
    if (budget) params.set('maxPrice', budget);
    const qParts: string[] = [];
    if (occasion && OCCASIONS[occasion]) qParts.push(...OCCASIONS[occasion].queries);
    if (recipient && recipient !== 'Self') qParts.push(recipient.toLowerCase());
    if (category) qParts.push(category.toLowerCase());
    if (qParts.length) params.set('q', qParts[0]);
    router.push(`/products?${params.toString()}`);
  };

  const selectCls = 'w-full px-4 py-3 border border-[#E9DED2] rounded-xl bg-white focus:outline-none focus:border-[#252525] text-[#252525]';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="bg-white rounded-2xl border border-[#E9DED2]/60 p-6 sm:p-8 space-y-6">
        <div>
          <label className="block text-sm font-semibold text-[#252525] mb-2">Budget</label>
          <div className="flex flex-wrap gap-2">
            {BUDGETS.map((b) => (
              <button
                key={b.label}
                onClick={() => setBudget(b.max === '' ? '' : String(b.max))}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
                  budget === String(b.max) ? 'bg-[#252525] text-white border-[#252525]' : 'bg-[#FAF8F5] text-[#252525] border-[#E9DED2] hover:border-[#252525]'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-semibold text-[#252525] mb-2">Occasion</label>
            <select value={occasion} onChange={(e) => setOccasion(e.target.value)} className={selectCls}>
              <option value="">Any occasion</option>
              {Object.entries(OCCASIONS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#252525] mb-2">Recipient</label>
            <select value={recipient} onChange={(e) => setRecipient(e.target.value)} className={selectCls}>
              <option value="">Anyone</option>
              {RECIPIENTS.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-[#252525] mb-2">Category</label>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={selectCls}>
              <option value="">Any category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <button
          onClick={findGifts}
          className="w-full flex items-center justify-center gap-2 bg-[#252525] text-white py-4 rounded-xl font-semibold hover:bg-[#1C1C1C] transition-colors"
        >
          <Gift className="w-5 h-5" /> Find Gifts <ArrowRight className="w-4 h-4" />
        </button>
        <p className="text-xs text-gray-500 text-center">
          Results open our product catalogue filtered by your choices. Final prices may differ on the retailer&apos;s site.
        </p>
      </div>
    </div>
  );
}
