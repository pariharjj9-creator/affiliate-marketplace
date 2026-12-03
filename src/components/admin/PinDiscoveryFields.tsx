'use client';

import { Plus, X, MapPin } from 'lucide-react';

export interface HotspotEntry {
  productId: string;
  x: number;
  y: number;
}

interface PinDiscoveryFieldsProps {
  pinCategory: string;
  tags: string;
  isTrending: boolean;
  hotspots: HotspotEntry[];
  products: { id: string; name: string; platform?: { name: string } | null }[];
  onChange: (patch: { pinCategory?: string; tags?: string; isTrending?: boolean }) => void;
  onHotspotsChange: (hotspots: HotspotEntry[]) => void;
}

const PIN_CATEGORIES = [
  "Men's Fashion", "Women's Fashion", 'Old Money Fashion', 'Korean Fashion', 'Streetwear',
  'Gen Z Fashion', 'Couple Outfits', 'Ethnic Fashion', 'Outfit Inspiration',
  'Aesthetic Room Decor', 'Home Interior', 'Bedroom Inspiration', 'Beauty and Skincare',
  'Hairstyles', 'Jewellery', 'Watches and Accessories', 'Travel Inspiration',
  'Fitness Inspiration', 'Luxury Lifestyle', 'Desk Setup', 'Gadgets', 'Gift Ideas',
  'Seasonal Inspiration', 'Wedding Inspiration', 'Minimal Lifestyle',
];

export default function PinDiscoveryFields({
  pinCategory, tags, isTrending, hotspots, products, onChange, onHotspotsChange,
}: PinDiscoveryFieldsProps) {
  const addHotspot = () => {
    const first = products.find((p) => !hotspots.some((h) => h.productId === p.id));
    if (!first) return;
    onHotspotsChange([...hotspots, { productId: first.id, x: 50, y: 50 }]);
  };

  const updateHotspot = (index: number, patch: Partial<HotspotEntry>) => {
    onHotspotsChange(hotspots.map((h, i) => (i === index ? { ...h, ...patch } : h)));
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Pin Category</label>
          <input
            type="text"
            list="pin-categories"
            value={pinCategory}
            onChange={(e) => onChange({ pinCategory: e.target.value })}
            placeholder="e.g. Korean Fashion"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#252525] focus:border-transparent outline-none"
          />
          <datalist id="pin-categories">
            {PIN_CATEGORIES.map((c) => <option key={c} value={c} />)}
          </datalist>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Tags (comma separated)</label>
          <input
            type="text"
            value={tags}
            onChange={(e) => onChange({ tags: e.target.value })}
            placeholder="outfit, streetwear, autumn"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#252525] focus:border-transparent outline-none"
          />
        </div>
      </div>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={isTrending}
          onChange={(e) => onChange({ isTrending: e.target.checked })}
          className="w-4 h-4 text-[#E60023] rounded focus:ring-[#E60023]"
        />
        <span className="text-sm font-medium text-gray-700">Mark as Trending Pin</span>
      </label>

      {/* Shoppable hotspots */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
            <MapPin className="w-4 h-4 text-[#E60023]" /> Shoppable Hotspots
          </label>
          <button
            type="button"
            onClick={addHotspot}
            disabled={products.length === 0}
            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium bg-[#252525] text-white rounded-lg hover:bg-[#1C1C1C] disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" /> Add hotspot
          </button>
        </div>
        <p className="text-xs text-gray-500 mb-3">
          Position markers on the first image (percentages). Visitors can tap a marker to see the product and shop it.
        </p>
        {hotspots.length === 0 ? (
          <p className="text-sm text-gray-400 border border-dashed border-gray-200 rounded-lg p-4 text-center">No hotspots. Add one to make this pin shoppable.</p>
        ) : (
          <div className="space-y-3">
            {hotspots.map((h, i) => (
              <div key={i} className="flex flex-wrap items-center gap-3 bg-gray-50 rounded-lg p-3">
                <select
                  value={h.productId}
                  onChange={(e) => updateHotspot(i, { productId: e.target.value })}
                  className="flex-1 min-w-[180px] px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#252525] focus:border-transparent outline-none"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}{p.platform ? ` — ${p.platform.name}` : ''}</option>
                  ))}
                </select>
                <label className="flex items-center gap-1 text-xs text-gray-500">
                  X%
                  <input
                    type="number" min={0} max={100}
                    value={h.x}
                    onChange={(e) => updateHotspot(i, { x: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })}
                    className="w-16 px-2 py-1.5 text-sm border border-gray-300 rounded-lg"
                  />
                </label>
                <label className="flex items-center gap-1 text-xs text-gray-500">
                  Y%
                  <input
                    type="number" min={0} max={100}
                    value={h.y}
                    onChange={(e) => updateHotspot(i, { y: Math.min(100, Math.max(0, Number(e.target.value) || 0)) })}
                    className="w-16 px-2 py-1.5 text-sm border border-gray-300 rounded-lg"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => onHotspotsChange(hotspots.filter((_, j) => j !== i))}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                  aria-label="Remove hotspot"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
