export type DesignStyle = 'Minimalist' | 'Classic' | 'Contemporary' | 'Filigree' | 'Statement';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'razorpay_upi' | 'razorpay_card' | 'razorpay_netbanking' | 'cod';

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  collections: string[];
  price: number;
  originalPrice?: number;
  description: string;
  images: string[];
  purity?: string;
  weight?: string;
  sizes: string[];
  design: DesignStyle;
  stock: number;
  isNewArrival: boolean;
  isBestSeller: boolean;
  specifications: Record<string, string>;
  createdAt: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  featured: boolean;
}

export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  price: number;
  originalPrice?: number;
  image: string;
  size: string;
  quantity: number;
  stock: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  image: string;
  size: string;
  quantity: number;
  unitPrice: number;
}

export interface ShippingAddress {
  customerName: string;
  mobile: string;
  email: string;
  addressLine: string;
  city: string;
  state: string;
  pinCode: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerUid?: string;
  items: OrderItem[];
  shippingAddress: ShippingAddress;
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  shippingFee: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'Pending' | 'Paid' | 'COD';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'flat';
  value: number;
  minOrder: number;
  active: boolean;
  description: string;
}

export interface Review {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
}

export interface BannerCollection {
  id: string;
  title: string;
  subtitle: string;
  targetCategory: string;
  image: string;
  ctaLabel: string;
}

export interface StoreSettings {
  heroHeadline: string;
  heroSubheading: string;
  heroVideoUrl: string;
  heroPosterImage: string;
  codEnabled: boolean;
  freeShippingThreshold: number;
  standardShippingFee: number;
  collections: BannerCollection[];
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  createdAt: string;
}

export interface CustomerUser {
  id: string;
  name: string;
  email: string;
  phone: string;
}

export interface StorefrontPayload {
  products: Product[];
  categories: CategoryItem[];
  coupons: Coupon[];
  reviews: Review[];
  settings: StoreSettings;
  razorpayConfigured: boolean;
}
