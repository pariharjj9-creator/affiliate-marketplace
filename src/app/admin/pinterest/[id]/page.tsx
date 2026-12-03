'use client';

import { use, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Save, ArrowLeft, Plus, X } from 'lucide-react';
import Link from 'next/link';
import ImageUploader from '@/components/admin/ImageUploader';
import PinDiscoveryFields, { HotspotEntry } from '@/components/admin/PinDiscoveryFields';
import AppImage from '@/components/AppImage';

interface CollectionOption {
  id: string;
  name: string;
}

interface ProductOption {
  id: string;
  name: string;
  status: string;
  platform?: { name: string } | null;
}

export default function EditPinterestPostPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [collections, setCollections] = useState<CollectionOption[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [images, setImages] = useState<Array<{ url: string; altText: string }>>([]);
  const [imageInput, setImageInput] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [hotspots, setHotspots] = useState<HotspotEntry[]>([]);

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    sourceUrl: '',
    collectionId: '',
    pinCategory: '',
    tags: '',
    isActive: true,
    isFeatured: false,
    isTrending: false,
    displayOrder: 0,
  });

  const fetchPost = useCallback(async () => {
    try {
      const response = await fetch(`/api/admin/pinterest/${id}`);
      const data = await response.json();

      setFormData({
        title: data.title || '',
        slug: data.slug || '',
        description: data.description || '',
        sourceUrl: data.sourceUrl || '',
        collectionId: data.collectionId || '',
        pinCategory: data.pinCategory || '',
        tags: Array.isArray(data.tags) ? data.tags.join(', ') : '',
        isActive: data.isActive ?? true,
        isFeatured: data.isFeatured ?? false,
        isTrending: data.isTrending ?? false,
        displayOrder: data.displayOrder ?? 0,
      });

      setImages(data.images || []);
      setSelectedProducts(data.products?.map((p: { productId: string }) => p.productId) || []);
      setHotspots(Array.isArray(data.hotspots) ? data.hotspots : []);
    } catch (error) {
      console.error('Failed to fetch post:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  const fetchCollections = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/pinterest/collections');
      const data = await response.json();
      setCollections(data);
    } catch (error) {
      console.error('Failed to fetch collections:', error);
    }
  }, []);

  const fetchProducts = useCallback(async () => {
    try {
      const response = await fetch('/api/admin/products');
      const data: ProductOption[] = await response.json();
      setProducts(data.filter((p) => p.status === 'PUBLISHED'));
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => {
      fetchPost();
      fetchCollections();
      fetchProducts();
    });
  }, [fetchPost, fetchCollections, fetchProducts]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        ...formData,
        displayOrder: Number(formData.displayOrder),
        images,
        productIds: selectedProducts,
        pinCategory: formData.pinCategory,
        tags: formData.tags.split(',').map((t) => t.trim()).filter(Boolean),
        hotspots: hotspots.filter((h) => selectedProducts.includes(h.productId)),
        isTrending: formData.isTrending,
      };

      const response = await fetch(`/api/admin/pinterest/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        router.push('/admin/pinterest');
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to update post');
      }
    } catch (error) {
      console.error('Failed to update post:', error);
      alert('Failed to update post');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]:
        type === 'checkbox'
          ? (e.target as HTMLInputElement).checked
          : type === 'number'
          ? Number(value)
          : value,
    }));
  };

  const addImage = () => {
    if (imageInput.trim()) {
      setImages([...images, { url: imageInput, altText: '' }]);
      setImageInput('');
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const toggleProduct = (productId: string) => {
    setSelectedProducts((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const generateSlug = () => {
    const slug = formData.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    setFormData((prev) => ({ ...prev, slug }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#252525]"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/pinterest"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Edit Inspiration Post</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="max-w-4xl">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-6">
          {/* Basic Information */}
          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  onBlur={generateSlug}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#252525] focus:border-transparent outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Slug *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    name="slug"
                    value={formData.slug}
                    onChange={handleChange}
                    required
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#252525] focus:border-transparent outline-none"
                  />
                  <button
                    type="button"
                    onClick={generateSlug}
                    className="px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-sm"
                  >
                    Auto
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#252525] focus:border-transparent outline-none"
              />
            </div>

            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Source URL
              </label>
              <input
                type="url"
                name="sourceUrl"
                value={formData.sourceUrl}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#252525] focus:border-transparent outline-none"
              />
            </div>
          </div>

          {/* Images */}
          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-semibold mb-4">Images</h3>
            <div className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={imageInput}
                  onChange={(e) => setImageInput(e.target.value)}
                  placeholder="Enter image URL"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#252525] focus:border-transparent outline-none"
                />
                <button
                  type="button"
                  onClick={addImage}
                  className="px-4 py-2 bg-[#252525] text-white rounded-lg hover:bg-[#1C1C1C] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <ImageUploader folder="pinterest" onUploaded={(url) => setImages([...images, { url, altText: '' }])} label="Add inspiration image" />

              {images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {images.map((image, index) => (
                    <div key={index} className="relative group">
                      <AppImage
                        src={image.url}
                        alt={`Image ${index + 1}`}
                        className="w-full aspect-square object-cover rounded-lg"
                       fill sizes="100vw" />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Collection */}
          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-semibold mb-4">Collection</h3>
            <select
              name="collectionId"
              value={formData.collectionId}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#252525] focus:border-transparent outline-none"
            >
              <option value="">No Collection</option>
              {collections.map((collection) => (
                <option key={collection.id} value={collection.id}>
                  {collection.name}
                </option>
              ))}
            </select>
          </div>

          {/* Associated Products */}
          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-semibold mb-4">Associated Products</h3>
            <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg p-4">
              {products.length > 0 ? (
                <div className="space-y-2">
                  {products.map((product) => (
                    <label
                      key={product.id}
                      className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selectedProducts.includes(product.id)}
                        onChange={() => toggleProduct(product.id)}
                        className="w-4 h-4 text-[#252525] rounded focus:ring-[#252525]"
                      />
                      <span className="text-sm">{product.name}</span>
                      <span className="text-xs text-gray-500 ml-auto">
                        {product.platform?.name}
                      </span>
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No products available</p>
              )}
            </div>
          </div>

          {/* Discovery: category, tags, trending, hotspots */}
          <div className="border-b border-gray-200 pb-6">
            <h3 className="text-lg font-semibold mb-4">Discovery & Shoppable Pins</h3>
            <PinDiscoveryFields
              pinCategory={formData.pinCategory}
              tags={formData.tags}
              isTrending={formData.isTrending}
              hotspots={hotspots}
              products={products.filter((p) => selectedProducts.includes(p.id))}
              onChange={(patch) => setFormData((prev) => ({ ...prev, ...patch }))}
              onHotspotsChange={setHotspots}
            />
          </div>

          {/* Status */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                name="isActive"
                value={formData.isActive.toString()}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#252525] focus:border-transparent outline-none"
              >
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>

            <div>
              <label className="flex items-center gap-2 mt-6">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={formData.isFeatured}
                  onChange={handleChange}
                  className="w-4 h-4 text-[#252525] rounded focus:ring-[#252525]"
                />
                <span className="text-sm font-medium text-gray-700">Featured</span>
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Display Order
              </label>
              <input
                type="number"
                name="displayOrder"
                value={formData.displayOrder}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#252525] focus:border-transparent outline-none"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-4 mt-6">
          <Link
            href="/admin/pinterest"
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 bg-[#252525] text-white px-6 py-2 rounded-lg hover:bg-[#1C1C1C] transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save Post'}
          </button>
        </div>
      </form>
    </div>
  );
}
