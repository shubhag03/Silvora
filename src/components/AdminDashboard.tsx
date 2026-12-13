import { useEffect, useState } from 'react';
import {
  Edit3,
  Lock,
  LogOut,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import type {
  CategoryItem,
  ContactInquiry,
  Coupon,
  DesignStyle,
  NewsletterSubscriber,
  Order,
  OrderStatus,
  Product,
  StoreSettings,
} from '../types.ts';
import { formatINR } from '../utils/format.ts';

type AdminTab = 'overview' | 'products' | 'categories' | 'orders' | 'coupons' | 'banners' | 'inquiries';

interface OverviewResponse {
  orders: Order[];
  coupons: Coupon[];
  inquiries: ContactInquiry[];
  subscribers: NewsletterSubscriber[];
  categories: CategoryItem[];
  products: Product[];
  settings: StoreSettings;
  razorpayConfigured: boolean;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const DESIGNS: DesignStyle[] = ['Minimalist', 'Classic', 'Contemporary', 'Filigree', 'Statement'];

export function AdminDashboard() {
  const { adminToken, setAdminToken, refreshStorefront, showToast } = useStore();

  const [needsSetup, setNeedsSetup] = useState(false);
  const [envConfigured, setEnvConfigured] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true);
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<OverviewResponse | null>(null);

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('Silver Rings');
  const [prodPrice, setProdPrice] = useState('');
  const [prodOrigPrice, setProdOrigPrice] = useState('');
  const [prodStock, setProdStock] = useState('10');
  const [prodPurity, setProdPurity] = useState('');
  const [prodWeight, setProdWeight] = useState('');
  const [prodSizes, setProdSizes] = useState('6, 7, 8, 9');
  const [prodDesign, setProdDesign] = useState<DesignStyle>('Minimalist');
  const [prodDesc, setProdDesc] = useState('');
  const [prodImages, setProdImages] = useState<string[]>([]);
  const [prodImageUrlInput, setProdImageUrlInput] = useState('');
  const [prodIsNew, setProdIsNew] = useState(true);
  const [prodIsBest, setProdIsBest] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // Category Form State
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');

  // Coupon Form State
  const [coupCode, setCoupCode] = useState('');
  const [coupType, setCoupType] = useState<'percentage' | 'flat'>('percentage');
  const [coupValue, setCoupValue] = useState('10');
  const [coupMin, setCoupMin] = useState('2000');
  const [coupDesc, setCoupDesc] = useState('');

  // Settings / Banners Form State
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings | null>(null);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((s: { needsSetup?: boolean; envConfigured?: boolean }) => {
        setNeedsSetup(Boolean(s.needsSetup));
        setEnvConfigured(Boolean(s.envConfigured));
      })
      .catch(() => {})
      .finally(() => setStatusLoading(false));
  }, []);

  const fetchOverview = async (token: string) => {
    const res = await fetch('/api/admin/overview', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.status === 401 || res.status === 403) {
      setAdminToken(null);
      return;
    }
    if (res.ok) {
      const payload = (await res.json()) as OverviewResponse;
      setData(payload);
      setSettingsDraft(payload.settings);
    }
  };

  useEffect(() => {
    if (adminToken) {
      fetchOverview(adminToken);
    }
  }, [adminToken]);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    try {
      const endpoint = needsSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const json = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !json.token) {
        setAuthError(json.error || 'Authentication failed.');
        return;
      }
      setNeedsSetup(false);
      setAdminToken(json.token);
      setPasswordInput('');
      showToast('Admin session active.');
    } catch {
      setAuthError('Network error authenticating admin.');
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdName('');
    setProdCategory(data?.categories[0]?.name || 'Silver Rings');
    setProdPrice('');
    setProdOrigPrice('');
    setProdStock('10');
    setProdPurity('');
    setProdWeight('');
    setProdSizes('Free Size');
    setProdDesign('Minimalist');
    setProdDesc('');
    setProdImages([]);
    setProdIsNew(true);
    setProdIsBest(false);
  };

  const startEditProduct = (p: Product) => {
    setEditingProductId(p.id);
    setProdName(p.name);
    setProdCategory(p.category);
    setProdPrice(String(p.price));
    setProdOrigPrice(p.originalPrice ? String(p.originalPrice) : '');
    setProdStock(String(p.stock));
    setProdPurity(p.purity || '');
    setProdWeight(p.weight || '');
    setProdSizes(p.sizes.join(', '));
    setProdDesign(p.design);
    setProdDesc(p.description);
    setProdImages(p.images);
    setProdIsNew(p.isNewArrival);
    setProdIsBest(p.isBestSeller);
    setActiveTab('products');
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || !adminToken) return;
    setUploadingImage(true);
    try {
      for (const file of Array.from(files)) {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Read failed'));
          reader.readAsDataURL(file);
        });
        const res = await fetch('/api/admin/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({ dataUrl }),
        });
        const json = (await res.json()) as { url?: string; error?: string };
        if (res.ok && json.url) {
          setProdImages((prev) => [...prev, json.url!]);
        } else {
          showToast(json.error || 'Image upload failed.', 'error');
        }
      }
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const payload = {
      name: prodName,
      category: prodCategory,
      price: Number(prodPrice),
      originalPrice: prodOrigPrice ? Number(prodOrigPrice) : undefined,
      stock: Number(prodStock),
      purity: prodPurity || undefined,
      weight: prodWeight || undefined,
      sizes: prodSizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      design: prodDesign,
      description: prodDesc,
      images: prodImages,
      isNewArrival: prodIsNew,
      isBestSeller: prodIsBest,
    };

    const url = editingProductId
      ? `/api/admin/products/${editingProductId}`
      : '/api/admin/products';
    const method = editingProductId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as { error?: string };
    if (!res.ok) {
      showToast(json.error || 'Could not save product.', 'error');
      return;
    }
    showToast(editingProductId ? 'Product updated.' : 'Product added to Silvora catalog.');
    resetProductForm();
    await fetchOverview(adminToken);
    await refreshStorefront();
  };

  const handleDeleteProduct = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/products/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      showToast('Product removed.');
      await fetchOverview(adminToken);
      await refreshStorefront();
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ name: catName, description: catDesc, featured: true }),
    });
    if (res.ok) {
      setCatName('');
      setCatDesc('');
      showToast('Category created.');
      await fetchOverview(adminToken);
      await refreshStorefront();
    }
  };

  const handleDeleteCategory = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      showToast('Category removed.');
      await fetchOverview(adminToken);
      await refreshStorefront();
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: OrderStatus) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      showToast(`Order marked ${status}.`);
      await fetchOverview(adminToken);
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const res = await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        code: coupCode,
        discountType: coupType,
        value: Number(coupValue),
        minOrder: Number(coupMin),
        description: coupDesc,
      }),
    });
    if (res.ok) {
      setCoupCode('');
      setCoupDesc('');
      showToast('Coupon created.');
      await fetchOverview(adminToken);
      await refreshStorefront();
    }
  };

  const handleToggleCoupon = async (coupon: Coupon) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/coupons/${coupon.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ active: !coupon.active }),
    });
    if (res.ok) {
      await fetchOverview(adminToken);
      await refreshStorefront();
    }
  };

  const handleDeleteCoupon = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/coupons/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      await fetchOverview(adminToken);
      await refreshStorefront();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !settingsDraft) return;
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify(settingsDraft),
    });
    if (res.ok) {
      showToast('Homepage banners and store settings saved.');
      await fetchOverview(adminToken);
      await refreshStorefront();
    }
  };

  if (statusLoading) {
    return (
      <div className="max-w-md mx-auto py-24 text-center text-sm text-[#6E6A64]">
        Loading store management...
      </div>
    );
  }

  if (!adminToken) {
    return (
      <section className="max-w-md mx-auto px-4 py-20">
        <div className="border border-[#E6E0D6] bg-[#FAF8F5] p-8 space-y-6">
          <div className="flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-[#1C1B19]" />
            <h1 className="font-serif text-3xl text-[#1C1B19]">
              {needsSetup ? 'Claim Admin Access' : 'Silvora Admin Sign In'}
            </h1>
          </div>
          <p className="text-sm text-[#4B4742] leading-relaxed">
            {needsSetup
              ? 'Create your store administrator password to manage jewellery products, photos, orders, coupons, and banners. (You can also override this anytime via ADMIN_PASSCODE in server environment secrets.)'
              : envConfigured
                ? 'Enter your configured ADMIN_PASSCODE to access store management.'
                : 'Enter your administrator password to access store management.'}
          </p>

          <form onSubmit={handleAuth} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1.5">
                {needsSetup ? 'Choose Admin Password (min 6 chars)' : 'Admin Password'}
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
              />
            </div>
            {authError && <p className="text-xs text-red-700">{authError}</p>}
            <button
              type="submit"
              className="w-full py-3.5 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.14em] uppercase cursor-pointer"
            >
              {needsSetup ? 'Claim Password & Enter Dashboard' : 'Sign In to Admin'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  const totalRevenue = (data?.orders || [])
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6E0D6] mb-8">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6A64] mb-1">
            Silvora Management
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
            Store Admin Dashboard
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setAdminToken(null)}
          className="inline-flex items-center gap-2 px-4 py-2 border border-[#D6C7B2] text-xs uppercase tracking-[0.12em] text-[#1C1B19] hover:border-[#1C1B19] cursor-pointer self-start sm:self-auto"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 pb-6 mb-8 border-b border-[#EFEAE2]">
        {(
          [
            ['overview', 'Overview'],
            ['products', `Products (${data?.products.length || 0})`],
            ['categories', `Categories (${data?.categories.length || 0})`],
            ['orders', `Orders (${data?.orders.length || 0})`],
            ['coupons', `Coupons (${data?.coupons.length || 0})`],
            ['banners', 'Banners & Store Settings'],
            ['inquiries', `Messages (${data?.inquiries.length || 0})`],
          ] as [AdminTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setActiveTab(key)}
            className={`px-4 py-2 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === key
                ? 'bg-[#1C1B19] text-[#FAF8F5] border-[#1C1B19]'
                : 'border-[#D6C7B2] text-[#4B4742] hover:border-[#1C1B19]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* TAB: OVERVIEW */}
      {activeTab === 'overview' && data && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="border border-[#E6E0D6] bg-[#FAF8F5] p-6">
              <span className="text-xs uppercase tracking-[0.12em] text-[#6E6A64]">
                Total Revenue
              </span>
              <p className="font-serif text-3xl text-[#1C1B19] mt-2 tabular-nums">
                {formatINR(totalRevenue)}
              </p>
            </div>
            <div className="border border-[#E6E0D6] bg-[#FAF8F5] p-6">
              <span className="text-xs uppercase tracking-[0.12em] text-[#6E6A64]">
                Customer Orders
              </span>
              <p className="font-serif text-3xl text-[#1C1B19] mt-2 tabular-nums">
                {data.orders.length}
              </p>
            </div>
            <div className="border border-[#E6E0D6] bg-[#FAF8F5] p-6">
              <span className="text-xs uppercase tracking-[0.12em] text-[#6E6A64]">
                Active Products
              </span>
              <p className="font-serif text-3xl text-[#1C1B19] mt-2 tabular-nums">
                {data.products.length}
              </p>
            </div>
            <div className="border border-[#E6E0D6] bg-[#FAF8F5] p-6">
              <span className="text-xs uppercase tracking-[0.12em] text-[#6E6A64]">
                Newsletter Subscribers
              </span>
              <p className="font-serif text-3xl text-[#1C1B19] mt-2 tabular-nums">
                {data.subscribers.length}
              </p>
            </div>
          </div>

          <div className="border border-[#E6E0D6] bg-[#F4EFE6]/55 p-6 text-sm text-[#4B4742] space-y-1">
            <p>
              <strong>Razorpay Payment Gateway:</strong>{' '}
              {data.razorpayConfigured
                ? 'Configured and active for UPI, Cards, and Net Banking.'
                : 'Not yet configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in server environment secrets to enable online payments.'}
            </p>
            <p>
              <strong>Product Photography:</strong> Upload your actual jewellery images under the
              Products tab to replace temporary placeholders while keeping original quality intact.
            </p>
          </div>
        </div>
      )}

      {/* TAB: PRODUCTS */}
      {activeTab === 'products' && data && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <form
            onSubmit={handleSaveProduct}
            className="lg:col-span-5 border border-[#E6E0D6] bg-[#FAF8F5] p-6 space-y-4 self-start"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-[#1C1B19]">
                {editingProductId ? 'Edit Product' : 'Add New Product'}
              </h2>
              {editingProductId && (
                <button
                  type="button"
                  onClick={resetProductForm}
                  className="text-xs underline text-[#6E6A64] cursor-pointer"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-[#D6C7B2]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                  Category *
                </label>
                <select
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-[#D6C7B2]"
                >
                  {data.categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                  Design Style
                </label>
                <select
                  value={prodDesign}
                  onChange={(e) => setProdDesign(e.target.value as DesignStyle)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-[#D6C7B2]"
                >
                  {DESIGNS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                  Price (₹) *
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={prodPrice}
                  onChange={(e) => setProdPrice(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-[#D6C7B2]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                  Original (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={prodOrigPrice}
                  onChange={(e) => setProdOrigPrice(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-[#D6C7B2]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                  Stock *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  value={prodStock}
                  onChange={(e) => setProdStock(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-[#D6C7B2]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                  Verified Silver Purity
                </label>
                <input
                  type="text"
                  value={prodPurity}
                  onChange={(e) => setProdPurity(e.target.value)}
                  placeholder="Optional (e.g. 925 Sterling)"
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-[#D6C7B2]"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                  Weight
                </label>
                <input
                  type="text"
                  value={prodWeight}
                  onChange={(e) => setProdWeight(e.target.value)}
                  placeholder="Optional (e.g. 4.2 g)"
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-[#D6C7B2]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                Sizes (comma separated)
              </label>
              <input
                type="text"
                value={prodSizes}
                onChange={(e) => setProdSizes(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-[#D6C7B2]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                Description
              </label>
              <textarea
                rows={3}
                value={prodDesc}
                onChange={(e) => setProdDesc(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#FAF8F5] border border-[#D6C7B2]"
              />
            </div>

            {/* Product Photos Upload */}
            <div className="space-y-2">
              <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64]">
                Product Photographs
              </label>
              <label className="flex items-center justify-center gap-2 px-4 py-3 border border-dashed border-[#1C1B19] bg-[#F4EFE6]/45 text-xs font-medium cursor-pointer hover:bg-[#F4EFE6]">
                <Upload className="w-4 h-4" />
                {uploadingImage ? 'Uploading...' : 'Upload Jewellery Photos (PNG / JPG / WebP)'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  className="hidden"
                  onChange={(e) => handleFileUpload(e.target.files)}
                />
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={prodImageUrlInput}
                  onChange={(e) => setProdImageUrlInput(e.target.value)}
                  placeholder="Or paste image URL"
                  className="flex-1 px-3 py-1.5 text-xs bg-[#FAF8F5] border border-[#D6C7B2]"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (prodImageUrlInput.trim()) {
                      setProdImages((prev) => [...prev, prodImageUrlInput.trim()]);
                      setProdImageUrlInput('');
                    }
                  }}
                  className="px-3 py-1.5 border border-[#1C1B19] text-xs cursor-pointer"
                >
                  Add URL
                </button>
              </div>

              {prodImages.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {prodImages.map((img, i) => (
                    <div key={`${img}-${i}`} className="relative w-16 h-16 border border-[#D6C7B2]">
                      <img src={img} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>
                          setProdImages((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        aria-label="Remove image"
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#1C1B19] text-white text-[10px] rounded-full cursor-pointer"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex gap-5 text-xs">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodIsNew}
                  onChange={(e) => setProdIsNew(e.target.checked)}
                />
                New Arrival
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodIsBest}
                  onChange={(e) => setProdIsBest(e.target.checked)}
                />
                Best Seller
              </label>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.14em] uppercase cursor-pointer"
            >
              {editingProductId ? 'Save Changes' : 'Create Product'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {data.products.map((p) => (
              <div
                key={p.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#E6E0D6] bg-[#FAF8F5] p-4"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    className="w-16 h-16 object-cover border border-[#E6E0D6] shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-serif text-lg text-[#1C1B19] truncate">{p.name}</h3>
                    <p className="text-xs text-[#6E6A64] tabular-nums">
                      {p.category} · {formatINR(p.price)} · Stock: {p.stock}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditProduct(p)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#D6C7B2] text-xs hover:border-[#1C1B19] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(p.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#D6C7B2] text-xs text-red-700 hover:border-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: CATEGORIES */}
      {activeTab === 'categories' && data && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <form
            onSubmit={handleAddCategory}
            className="lg:col-span-4 border border-[#E6E0D6] bg-[#FAF8F5] p-6 space-y-4 self-start"
          >
            <h2 className="font-serif text-2xl text-[#1C1B19]">Create Category</h2>
            <div>
              <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                Category Name
              </label>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g. Silver Toe Rings"
                className="w-full px-3 py-2 text-sm border border-[#D6C7B2]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D6C7B2]"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 w-full py-3 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Category
            </button>
          </form>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {data.categories.map((c) => (
              <div
                key={c.id}
                className="border border-[#E6E0D6] bg-[#FAF8F5] p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <h3 className="font-serif text-xl text-[#1C1B19]">{c.name}</h3>
                  <p className="text-xs text-[#6E6A64] mt-1">{c.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(c.id)}
                  aria-label={`Delete ${c.name}`}
                  className="p-1.5 text-[#8C867E] hover:text-red-700 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: ORDERS */}
      {activeTab === 'orders' && data && (
        <div className="space-y-4">
          {data.orders.length === 0 ? (
            <div className="border border-[#E6E0D6] p-12 text-center text-sm text-[#6E6A64]">
              No customer orders have been placed yet.
            </div>
          ) : (
            data.orders.map((order) => (
              <div
                key={order.id}
                className="border border-[#E6E0D6] bg-[#FAF8F5] p-6 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#EFEAE2]">
                  <div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-base text-[#1C1B19] tabular-nums">
                        {order.orderNumber}
                      </span>
                      <span className="text-xs text-[#6E6A64]">
                        {new Date(order.createdAt).toLocaleString('en-IN')}
                      </span>
                    </div>
                    <p className="text-xs text-[#4B4742] mt-1">
                      Payment: {order.paymentMethod.toUpperCase()} ({order.paymentStatus}) · Total:{' '}
                      <strong className="tabular-nums">{formatINR(order.totalAmount)}</strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#6E6A64]">Status:</label>
                    <select
                      value={order.status}
                      onChange={(e) =>
                        handleUpdateOrderStatus(order.id, e.target.value as OrderStatus)
                      }
                      className="px-3 py-1.5 text-xs font-medium border border-[#D6C7B2] bg-[#FAF8F5] cursor-pointer"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                  <div>
                    <span className="uppercase tracking-[0.1em] text-[#6E6A64] block mb-1">
                      Customer & Delivery Address
                    </span>
                    <p className="text-sm font-medium text-[#1C1B19]">
                      {order.shippingAddress.customerName}
                    </p>
                    <p className="text-[#4B4742]">
                      {order.shippingAddress.mobile} · {order.shippingAddress.email}
                    </p>
                    <p className="text-[#4B4742] mt-1">
                      {order.shippingAddress.addressLine}, {order.shippingAddress.city},{' '}
                      {order.shippingAddress.state} - {order.shippingAddress.pinCode}
                    </p>
                  </div>
                  <div>
                    <span className="uppercase tracking-[0.1em] text-[#6E6A64] block mb-1">
                      Items Ordered
                    </span>
                    <ul className="space-y-1 text-[#1C1B19]">
                      {order.items.map((it) => (
                        <li key={`${it.productId}-${it.size}`} className="tabular-nums">
                          {it.quantity}× {it.name} ({it.size}) —{' '}
                          {formatINR(it.unitPrice * it.quantity)}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB: COUPONS */}
      {activeTab === 'coupons' && data && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <form
            onSubmit={handleCreateCoupon}
            className="lg:col-span-4 border border-[#E6E0D6] bg-[#FAF8F5] p-6 space-y-4 self-start"
          >
            <h2 className="font-serif text-2xl text-[#1C1B19]">Create Discount Coupon</h2>
            <div>
              <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                Code
              </label>
              <input
                type="text"
                required
                value={coupCode}
                onChange={(e) => setCoupCode(e.target.value.toUpperCase())}
                placeholder="FESTIVE15"
                className="w-full px-3 py-2 text-sm border border-[#D6C7B2] uppercase"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                  Type
                </label>
                <select
                  value={coupType}
                  onChange={(e) => setCoupType(e.target.value as 'percentage' | 'flat')}
                  className="w-full px-3 py-2 text-sm border border-[#D6C7B2]"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="flat">Flat (₹)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                  Value
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={coupValue}
                  onChange={(e) => setCoupValue(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#D6C7B2]"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                Minimum Order (₹)
              </label>
              <input
                type="number"
                min={0}
                value={coupMin}
                onChange={(e) => setCoupMin(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-[#D6C7B2]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                Description
              </label>
              <input
                type="text"
                value={coupDesc}
                onChange={(e) => setCoupDesc(e.target.value)}
                placeholder="15% off on orders above ₹2,000"
                className="w-full px-3 py-2 text-sm border border-[#D6C7B2]"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold uppercase tracking-[0.12em] cursor-pointer"
            >
              Save Coupon
            </button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {data.coupons.map((c) => (
              <div
                key={c.id}
                className="border border-[#E6E0D6] bg-[#FAF8F5] p-5 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-base text-[#1C1B19]">{c.code}</span>
                    <span className="text-xs text-[#6E6A64]">
                      {c.active ? 'Active' : 'Paused'}
                    </span>
                  </div>
                  <p className="text-xs text-[#6E6A64] mt-1 tabular-nums">
                    {c.discountType === 'percentage' ? `${c.value}% off` : `${formatINR(c.value)} off`}{' '}
                    · Min Order {formatINR(c.minOrder)} · {c.description}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleCoupon(c)}
                    className="px-3 py-1.5 border border-[#D6C7B2] text-xs cursor-pointer"
                  >
                    {c.active ? 'Pause' : 'Activate'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCoupon(c.id)}
                    className="p-1.5 text-[#8C867E] hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: BANNERS & STORE SETTINGS */}
      {activeTab === 'banners' && settingsDraft && (
        <form
          onSubmit={handleSaveSettings}
          className="max-w-3xl border border-[#E6E0D6] bg-[#FAF8F5] p-6 sm:p-8 space-y-6"
        >
          <h2 className="font-serif text-2xl text-[#1C1B19]">
            Homepage Cinematic Hero & Store Settings
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                Hero Headline
              </label>
              <input
                type="text"
                value={settingsDraft.heroHeadline}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, heroHeadline: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-[#D6C7B2]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                Hero Subheading
              </label>
              <input
                type="text"
                value={settingsDraft.heroSubheading}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, heroSubheading: e.target.value })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-[#D6C7B2]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                Custom Background Video URL (.mp4 / .webm)
              </label>
              <input
                type="text"
                value={settingsDraft.heroVideoUrl}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, heroVideoUrl: e.target.value })
                }
                placeholder="Optional — leave blank to use built-in slow-motion silver reel"
                className="w-full px-3.5 py-2.5 text-sm border border-[#D6C7B2]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-[#E6E0D6]">
            <div>
              <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                Free Shipping Threshold (₹)
              </label>
              <input
                type="number"
                min={0}
                value={settingsDraft.freeShippingThreshold}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    freeShippingThreshold: Number(e.target.value),
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-[#D6C7B2]"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                Standard Shipping Fee (₹)
              </label>
              <input
                type="number"
                min={0}
                value={settingsDraft.standardShippingFee}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    standardShippingFee: Number(e.target.value),
                  })
                }
                className="w-full px-3.5 py-2.5 text-sm border border-[#D6C7B2]"
              />
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-sm text-[#1C1B19] cursor-pointer">
            <input
              type="checkbox"
              checked={settingsDraft.codEnabled}
              onChange={(e) =>
                setSettingsDraft({ ...settingsDraft, codEnabled: e.target.checked })
              }
              className="w-4 h-4 accent-[#1C1B19]"
            />
            Enable Cash on Delivery (COD) at Checkout
          </label>

          <button
            type="submit"
            className="px-8 py-3.5 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.14em] uppercase cursor-pointer"
          >
            Save Storefront Settings
          </button>
        </form>
      )}

      {/* TAB: INQUIRIES */}
      {activeTab === 'inquiries' && data && (
        <div className="space-y-4">
          {data.inquiries.length === 0 ? (
            <div className="border border-[#E6E0D6] p-12 text-center text-sm text-[#6E6A64]">
              No customer contact inquiries yet.
            </div>
          ) : (
            data.inquiries.map((inq) => (
              <div key={inq.id} className="border border-[#E6E0D6] bg-[#FAF8F5] p-5 space-y-1.5">
                <div className="flex justify-between gap-4">
                  <span className="font-medium text-sm text-[#1C1B19]">
                    {inq.subject} — {inq.name}
                  </span>
                  <span className="text-xs text-[#8C867E]">
                    {new Date(inq.createdAt).toLocaleDateString('en-IN')}
                  </span>
                </div>
                <p className="text-xs text-[#6E6A64]">
                  {inq.email} {inq.phone ? `· ${inq.phone}` : ''}
                </p>
                <p className="text-sm text-[#4B4742] pt-1">{inq.message}</p>
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
}
