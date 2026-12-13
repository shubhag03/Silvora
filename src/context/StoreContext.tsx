import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from '../data/seedData.ts';
import type {
  CartItem,
  CategoryItem,
  Coupon,
  CustomerUser,
  Order,
  Product,
  Review,
  StorefrontPayload,
  StoreSettings,
} from '../types.ts';
import { trackEvent } from '../utils/format.ts';

export interface ShopFilterState {
  category: string;
  search: string;
  onlyNewArrivals: boolean;
  onlyBestSellers: boolean;
  onlyInStock: boolean;
  design: string;
  minPrice: number;
  maxPrice: number;
  sortBy: 'newest' | 'price_asc' | 'price_desc' | 'best_selling';
}

const DEFAULT_FILTERS: ShopFilterState = {
  category: 'All',
  search: '',
  onlyNewArrivals: false,
  onlyBestSellers: false,
  onlyInStock: false,
  design: 'All',
  minPrice: 0,
  maxPrice: 25000,
  sortBy: 'best_selling',
};

interface ToastMessage {
  id: string;
  text: string;
  tone?: 'default' | 'error';
}

interface StoreContextValue {
  products: Product[];
  categories: CategoryItem[];
  coupons: Coupon[];
  reviews: Review[];
  settings: StoreSettings;
  razorpayConfigured: boolean;
  isLoading: boolean;
  refreshStorefront: () => Promise<void>;

  // Navigation
  currentPath: string;
  navigate: (path: string) => void;
  goToShop: (opts?: Partial<ShopFilterState>) => void;
  shopFilters: ShopFilterState;
  setShopFilters: React.Dispatch<React.SetStateAction<ShopFilterState>>;
  resetShopFilters: () => void;

  // Cart
  cart: CartItem[];
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  addToCart: (product: Product, size?: string, quantity?: number, openDrawer?: boolean) => void;
  removeFromCart: (productId: string, size: string) => void;
  updateCartQuantity: (productId: string, size: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  appliedCoupon: Coupon | null;
  couponDiscount: number;
  applyCouponCode: (code: string) => Promise<{ ok: boolean; error?: string }>;
  removeCoupon: () => void;
  shippingFee: number;
  finalPayable: number;

  // Wishlist
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  // Quick View & Search Modals
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;

  // Auth (strictly in memory, never localStorage)
  customerToken: string | null;
  customerUser: CustomerUser | null;
  setCustomerSession: (token: string | null, user: CustomerUser | null) => void;
  adminToken: string | null;
  setAdminToken: (token: string | null) => void;

  // Last placed order
  lastPlacedOrder: Order | null;
  setLastPlacedOrder: (order: Order | null) => void;

  // Reviews
  addReviewLocal: (review: Review) => void;

  // Toast notifications
  toasts: ToastMessage[];
  showToast: (text: string, tone?: 'default' | 'error') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'silvora_cart_v1';
const WISHLIST_STORAGE_KEY = 'silvora_wishlist_v1';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<CategoryItem[]>(INITIAL_CATEGORIES);
  const [coupons, setCoupons] = useState<Coupon[]>(INITIAL_COUPONS);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(INITIAL_SETTINGS);
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [currentPath, setCurrentPath] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    return window.location.pathname || '/';
  });

  const [shopFilters, setShopFilters] = useState<ShopFilterState>(DEFAULT_FILTERS);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as CartItem[]) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [customerToken, setCustomerToken] = useState<string | null>(null);
  const [customerUser, setCustomerUser] = useState<CustomerUser | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string, tone: 'default' | 'error' = 'default') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const refreshStorefront = useCallback(async () => {
    try {
      const res = await fetch('/api/storefront');
      if (!res.ok) return;
      const data = (await res.json()) as StorefrontPayload;
      setProducts(data.products);
      setCategories(data.categories);
      setCoupons(data.coupons);
      setReviews(data.reviews);
      setSettings(data.settings);
      setRazorpayConfigured(data.razorpayConfigured);
    } catch {
      // Retain graceful initial data if server is restarting
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStorefront();
  }, [refreshStorefront]);

  // Optional GA4 setup when VITE_GA_MEASUREMENT_ID is defined
  useEffect(() => {
    const gaId = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;
    if (!gaId) return;
    const existing = document.getElementById('silvora-ga');
    if (existing) return;
    const script = document.createElement('script');
    script.id = 'silvora-ga';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);
    const win = window as unknown as { dataLayer: unknown[]; gtag: (...args: unknown[]) => void };
    win.dataLayer = win.dataLayer || [];
    win.gtag = function gtag(...args: unknown[]) {
      win.dataLayer.push(args);
    };
    win.gtag('js', new Date());
    win.gtag('config', gaId);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota issues
    }
  }, [wishlist]);

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goToShop = useCallback(
    (opts?: Partial<ShopFilterState>) => {
      setShopFilters({
        ...DEFAULT_FILTERS,
        ...(opts || {}),
      });
      navigate('/shop');
    },
    [navigate]
  );

  const resetShopFilters = useCallback(() => {
    setShopFilters(DEFAULT_FILTERS);
  }, []);

  const addToCart = useCallback(
    (product: Product, size?: string, quantity = 1, openDrawer = true) => {
      if (product.stock <= 0) {
        showToast(`${product.name} is currently out of stock.`, 'error');
        return;
      }
      const chosenSize = size || product.sizes[0] || 'Free Size';
      setCart((prev) => {
        const idx = prev.findIndex(
          (item) => item.productId === product.id && item.size === chosenSize
        );
        if (idx >= 0) {
          const next = [...prev];
          const updatedQty = Math.min(product.stock, next[idx].quantity + quantity);
          next[idx] = { ...next[idx], quantity: updatedQty, stock: product.stock };
          return next;
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            slug: product.slug,
            price: product.price,
            originalPrice: product.originalPrice,
            image: product.images[0] || '',
            size: chosenSize,
            quantity: Math.min(product.stock, quantity),
            stock: product.stock,
          },
        ];
      });
      trackEvent('add_to_cart', { item_id: product.id, item_name: product.name, value: product.price });
      showToast(`Added ${product.name} to your bag.`);
      if (openDrawer) setIsCartOpen(true);
    },
    [showToast]
  );

  const removeFromCart = useCallback((productId: string, size: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.size === size)));
  }, []);

  const updateCartQuantity = useCallback((productId: string, size: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((i) => !(i.productId === productId && i.size === size)));
      return;
    }
    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId && i.size === size
          ? { ...i, quantity: Math.min(Math.max(1, quantity), i.stock || 20) }
          : i
      )
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCoupon(null);
  }, []);

  const cartCount = useMemo(() => cart.reduce((acc, i) => acc + i.quantity, 0), [cart]);
  const cartSubtotal = useMemo(() => cart.reduce((acc, i) => acc + i.price * i.quantity, 0), [cart]);

  const couponDiscount = useMemo(() => {
    if (!appliedCoupon || cartSubtotal < appliedCoupon.minOrder) return 0;
    return appliedCoupon.discountType === 'percentage'
      ? Math.round((cartSubtotal * appliedCoupon.value) / 100)
      : Math.min(cartSubtotal, appliedCoupon.value);
  }, [appliedCoupon, cartSubtotal]);

  const shippingFee = useMemo(() => {
    if (cart.length === 0) return 0;
    const afterDiscount = Math.max(0, cartSubtotal - couponDiscount);
    return afterDiscount >= settings.freeShippingThreshold ? 0 : settings.standardShippingFee;
  }, [cart.length, cartSubtotal, couponDiscount, settings]);

  const finalPayable = useMemo(
    () => Math.max(0, cartSubtotal - couponDiscount) + shippingFee,
    [cartSubtotal, couponDiscount, shippingFee]
  );

  const applyCouponCode = useCallback(
    async (code: string) => {
      try {
        const res = await fetch('/api/coupons/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ code, subtotal: cartSubtotal }),
        });
        const data = (await res.json()) as { coupon?: Coupon; error?: string };
        if (!res.ok || !data.coupon) {
          return { ok: false, error: data.error || 'Invalid coupon code.' };
        }
        setAppliedCoupon(data.coupon);
        showToast(`Coupon ${data.coupon.code} applied.`);
        return { ok: true };
      } catch {
        return { ok: false, error: 'Unable to validate coupon right now.' };
      }
    },
    [cartSubtotal, showToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast('Removed from wishlist.');
          return prev.filter((id) => id !== productId);
        }
        showToast('Saved to wishlist.');
        return [...prev, productId];
      });
    },
    [showToast]
  );

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const setCustomerSession = useCallback((token: string | null, user: CustomerUser | null) => {
    setCustomerToken(token);
    setCustomerUser(user);
  }, []);

  const addReviewLocal = useCallback((review: Review) => {
    setReviews((prev) => [review, ...prev]);
  }, []);

  const value: StoreContextValue = {
    products,
    categories,
    coupons,
    reviews,
    settings,
    razorpayConfigured,
    isLoading,
    refreshStorefront,
    currentPath,
    navigate,
    goToShop,
    shopFilters,
    setShopFilters,
    resetShopFilters,
    cart,
    isCartOpen,
    setIsCartOpen,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    cartCount,
    cartSubtotal,
    appliedCoupon,
    couponDiscount,
    applyCouponCode,
    removeCoupon,
    shippingFee,
    finalPayable,
    wishlist,
    toggleWishlist,
    isWishlisted,
    quickViewProduct,
    setQuickViewProduct,
    isSearchOpen,
    setIsSearchOpen,
    customerToken,
    customerUser,
    setCustomerSession,
    adminToken,
    setAdminToken,
    lastPlacedOrder,
    setLastPlacedOrder,
    addReviewLocal,
    toasts,
    showToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
