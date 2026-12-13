import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express, { type NextFunction, type Request, type Response } from 'express';
import { createServer as createViteServer } from 'vite';
import {
  INITIAL_CATEGORIES,
  INITIAL_COUPONS,
  INITIAL_PRODUCTS,
  INITIAL_SETTINGS,
} from './src/data/seedData.ts';
import type {
  CategoryItem,
  ContactInquiry,
  Coupon,
  NewsletterSubscriber,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  Review,
  ShippingAddress,
  StoreSettings,
} from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'silvora-db.json');
const UPLOADS_DIR = path.resolve(__dirname, 'public', 'uploads');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  passwordHash: string;
  createdAt: string;
}

interface DatabaseSchema {
  products: Product[];
  categories: CategoryItem[];
  orders: Order[];
  coupons: Coupon[];
  reviews: Review[];
  settings: StoreSettings;
  inquiries: ContactInquiry[];
  subscribers: NewsletterSubscriber[];
  customers: CustomerRecord[];
  adminAuth: {
    passwordHash: string | null;
  };
}

function createInitialDb(): DatabaseSchema {
  return {
    products: INITIAL_PRODUCTS,
    categories: INITIAL_CATEGORIES,
    orders: [],
    coupons: INITIAL_COUPONS,
    reviews: [],
    settings: INITIAL_SETTINGS,
    inquiries: [],
    subscribers: [],
    customers: [],
    adminAuth: {
      passwordHash: null,
    },
  };
}

function loadDb(): DatabaseSchema {
  if (!fs.existsSync(DB_FILE)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    const defaults = createInitialDb();
    return {
      products: Array.isArray(parsed.products) ? parsed.products : defaults.products,
      categories: Array.isArray(parsed.categories) ? parsed.categories : defaults.categories,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      coupons: Array.isArray(parsed.coupons) ? parsed.coupons : defaults.coupons,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      settings: parsed.settings ? { ...defaults.settings, ...parsed.settings } : defaults.settings,
      inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : [],
      customers: Array.isArray(parsed.customers) ? parsed.customers : [],
      adminAuth: parsed.adminAuth ?? { passwordHash: null },
    };
  } catch {
    const fallback = createInitialDb();
    fs.writeFileSync(DB_FILE, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

let db: DatabaseSchema = loadDb();

function saveDb(): void {
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

// Ephemeral fallback signing key when SESSION_SECRET isn't provided
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function timingSafeComparePlain(a: string, b: string): boolean {
  const aHash = crypto.createHash('sha256').update(a).digest();
  const bHash = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

interface TokenPayload {
  sub: string;
  role: 'admin' | 'customer';
  exp: number;
}

function signToken(payload: TokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractBearer(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice(7).trim();
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const token = extractBearer(req);
  if (!token) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'admin') {
    res.status(403).json({ error: 'Invalid or expired admin session.' });
    return;
  }
  next();
}

function getOptionalCustomer(req: Request): CustomerRecord | null {
  const token = extractBearer(req);
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'customer') return null;
  return db.customers.find((c) => c.id === payload.sub) ?? null;
}

function isRazorpayConfigured(): boolean {
  return Boolean(process.env.RAZORPAY_KEY_ID?.trim() && process.env.RAZORPAY_KEY_SECRET?.trim());
}

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isSafeImagePath(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/uploads/') || url.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

function computeOrderTotals(
  requestedItems: { productId: string; size: string; quantity: number }[],
  couponCodeRaw?: string
) {
  let subtotal = 0;
  const verifiedItems: Order['items'] = [];

  for (const item of requestedItems) {
    const product = db.products.find((p) => p.id === item.productId);
    if (!product) {
      throw new Error(`Product ${item.productId} is no longer available.`);
    }
    const qty = Math.max(1, Math.min(20, Math.floor(Number(item.quantity) || 1)));
    if (product.stock < qty) {
      throw new Error(`Only ${product.stock} left in stock for ${product.name}.`);
    }
    subtotal += product.price * qty;
    verifiedItems.push({
      productId: product.id,
      name: product.name,
      image: product.images[0] || '',
      size: sanitizeString(item.size, 40) || product.sizes[0] || 'Free Size',
      quantity: qty,
      unitPrice: product.price,
    });
  }

  let discountAmount = 0;
  let appliedCode: string | undefined;
  if (couponCodeRaw) {
    const normalized = couponCodeRaw.trim().toUpperCase();
    const coupon = db.coupons.find((c) => c.code.toUpperCase() === normalized && c.active);
    if (!coupon) {
      throw new Error('Coupon code is invalid or inactive.');
    }
    if (subtotal < coupon.minOrder) {
      throw new Error(`Minimum order of ₹${coupon.minOrder.toLocaleString('en-IN')} required for ${coupon.code}.`);
    }
    discountAmount =
      coupon.discountType === 'percentage'
        ? Math.round((subtotal * coupon.value) / 100)
        : Math.min(subtotal, coupon.value);
    appliedCode = coupon.code;
  }

  const afterDiscount = Math.max(0, subtotal - discountAmount);
  const shippingFee =
    afterDiscount >= db.settings.freeShippingThreshold ? 0 : db.settings.standardShippingFee;
  const totalAmount = afterDiscount + shippingFee;

  return { verifiedItems, subtotal, discountAmount, appliedCode, shippingFee, totalAmount };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '10mb' }));
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Public Storefront Payload
  app.get('/api/storefront', (_req, res) => {
    res.json({
      products: db.products,
      categories: db.categories,
      coupons: db.coupons.filter((c) => c.active),
      reviews: db.reviews,
      settings: db.settings,
      razorpayConfigured: isRazorpayConfigured(),
    });
  });

  // Validate Coupon
  app.post('/api/coupons/validate', (req, res) => {
    const code = sanitizeString(req.body?.code, 40).toUpperCase();
    const subtotal = Number(req.body?.subtotal) || 0;
    const coupon = db.coupons.find((c) => c.code.toUpperCase() === code && c.active);
    if (!coupon) {
      res.status(404).json({ error: 'Invalid or expired coupon code.' });
      return;
    }
    if (subtotal < coupon.minOrder) {
      res.status(400).json({
        error: `Add ₹${(coupon.minOrder - subtotal).toLocaleString('en-IN')} more to apply ${coupon.code}.`,
      });
      return;
    }
    const discountAmount =
      coupon.discountType === 'percentage'
        ? Math.round((subtotal * coupon.value) / 100)
        : Math.min(subtotal, coupon.value);
    res.json({ coupon, discountAmount });
  });

  // Product Reviews (Customer-submitted)
  app.post('/api/products/:id/reviews', (req, res) => {
    const product = db.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const authorName = sanitizeString(req.body?.authorName, 80);
    const title = sanitizeString(req.body?.title, 120);
    const comment = sanitizeString(req.body?.comment, 800);
    const rating = Math.round(Number(req.body?.rating));

    if (!authorName || !comment || Number.isNaN(rating) || rating < 1 || rating > 5) {
      res.status(400).json({ error: 'Please provide your name, rating (1-5), and review.' });
      return;
    }

    const review: Review = {
      id: `rev-${crypto.randomUUID().slice(0, 8)}`,
      productId: product.id,
      authorName,
      rating,
      title: title || 'Verified Feedback',
      comment,
      createdAt: new Date().toISOString(),
    };
    db.reviews.unshift(review);
    saveDb();
    res.status(201).json({ review });
  });

  // Customer Accounts
  app.post('/api/customers/register', (req, res) => {
    const name = sanitizeString(req.body?.name, 80);
    const email = sanitizeString(req.body?.email, 120).toLowerCase();
    const phone = sanitizeString(req.body?.phone, 20);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!name || !email || !email.includes('@') || password.length < 6) {
      res.status(400).json({ error: 'Valid name, email, and a password of at least 6 characters are required.' });
      return;
    }
    if (db.customers.some((c) => c.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const customer: CustomerRecord = {
      id: `cust-${crypto.randomUUID().slice(0, 10)}`,
      name,
      email,
      phone,
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    db.customers.push(customer);
    saveDb();

    const token = signToken({
      sub: customer.id,
      role: 'customer',
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    res.status(201).json({
      token,
      user: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone },
    });
  });

  app.post('/api/customers/login', (req, res) => {
    const email = sanitizeString(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const customer = db.customers.find((c) => c.email === email);
    if (!customer || !verifyPassword(password, customer.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = signToken({
      sub: customer.id,
      role: 'customer',
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });
    res.json({
      token,
      user: { id: customer.id, name: customer.name, email: customer.email, phone: customer.phone },
    });
  });

  app.get('/api/customers/orders', (req, res) => {
    const customer = getOptionalCustomer(req);
    if (!customer) {
      res.status(401).json({ error: 'Please sign in to view your orders.' });
      return;
    }
    const orders = db.orders.filter(
      (o) =>
        o.customerUid === customer.id ||
        o.shippingAddress.email.toLowerCase() === customer.email.toLowerCase()
    );
    res.json({ orders });
  });

  // Track order by Order Number + Mobile/Email
  app.post('/api/orders/track', (req, res) => {
    const orderNumber = sanitizeString(req.body?.orderNumber, 40).toUpperCase();
    const contact = sanitizeString(req.body?.contact, 120).toLowerCase();
    if (!orderNumber || !contact) {
      res.status(400).json({ error: 'Order number and email/mobile are required.' });
      return;
    }
    const order = db.orders.find(
      (o) =>
        o.orderNumber.toUpperCase() === orderNumber &&
        (o.shippingAddress.email.toLowerCase() === contact ||
          o.shippingAddress.mobile.replace(/\D/g, '').endsWith(contact.replace(/\D/g, '')))
    );
    if (!order) {
      res.status(404).json({ error: 'No matching order found. Please check your Order ID and contact details.' });
      return;
    }
    res.json({ order });
  });

  // Razorpay Order Creation (Real API only, never simulated)
  app.post('/api/payments/razorpay/create-order', async (req, res) => {
    const keyId = process.env.RAZORPAY_KEY_ID?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!keyId || !keySecret) {
      res.status(503).json({
        error:
          'Online payment gateway (Razorpay) is not configured yet. Please add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET environment secrets or choose Cash on Delivery if enabled.',
      });
      return;
    }
    try {
      const items = Array.isArray(req.body?.items) ? req.body.items : [];
      if (items.length === 0) {
        res.status(400).json({ error: 'Cart is empty.' });
        return;
      }
      const couponCode = sanitizeString(req.body?.couponCode, 40);
      const totals = computeOrderTotals(items, couponCode);
      const receipt = `SLV-${Date.now()}`;
      const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');

      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: Math.round(totals.totalAmount * 100),
          currency: 'INR',
          receipt,
        }),
      });
      const rzpData = (await rzpRes.json()) as { id?: string; error?: { description?: string } };
      if (!rzpRes.ok || !rzpData.id) {
        res.status(502).json({
          error: rzpData.error?.description || 'Unable to initialize Razorpay payment order.',
        });
        return;
      }
      res.json({
        razorpayOrderId: rzpData.id,
        keyId,
        amount: Math.round(totals.totalAmount * 100),
        currency: 'INR',
      });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to prepare payment.' });
    }
  });

  // Create Order (COD or Verified Razorpay Payment)
  app.post('/api/orders', (req, res) => {
    try {
      const items = Array.isArray(req.body?.items) ? req.body.items : [];
      if (items.length === 0) {
        res.status(400).json({ error: 'Your shopping bag is empty.' });
        return;
      }

      const addr = req.body?.shippingAddress as Partial<ShippingAddress> | undefined;
      const shippingAddress: ShippingAddress = {
        customerName: sanitizeString(addr?.customerName, 100),
        mobile: sanitizeString(addr?.mobile, 20),
        email: sanitizeString(addr?.email, 120),
        addressLine: sanitizeString(addr?.addressLine, 260),
        city: sanitizeString(addr?.city, 80),
        state: sanitizeString(addr?.state, 80),
        pinCode: sanitizeString(addr?.pinCode, 10),
      };

      if (
        !shippingAddress.customerName ||
        shippingAddress.mobile.replace(/\D/g, '').length < 10 ||
        !shippingAddress.email.includes('@') ||
        !shippingAddress.addressLine ||
        !shippingAddress.city ||
        !shippingAddress.state ||
        !/^\d{6}$/.test(shippingAddress.pinCode)
      ) {
        res.status(400).json({
          error: 'Please enter complete delivery details including a valid 10-digit mobile number and 6-digit PIN code.',
        });
        return;
      }

      const paymentMethod = req.body?.paymentMethod as PaymentMethod;
      const validMethods: PaymentMethod[] = [
        'razorpay_upi',
        'razorpay_card',
        'razorpay_netbanking',
        'cod',
      ];
      if (!validMethods.includes(paymentMethod)) {
        res.status(400).json({ error: 'Unsupported payment method.' });
        return;
      }

      if (paymentMethod === 'cod' && !db.settings.codEnabled) {
        res.status(400).json({ error: 'Cash on Delivery is currently disabled.' });
        return;
      }

      const couponCode = sanitizeString(req.body?.couponCode, 40);
      const totals = computeOrderTotals(items, couponCode);

      let paymentStatus: Order['paymentStatus'] = 'COD';
      let razorpayOrderId: string | undefined;
      let razorpayPaymentId: string | undefined;

      if (paymentMethod !== 'cod') {
        const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
        if (!keySecret) {
          res.status(503).json({
            error: 'Razorpay payment verification requires RAZORPAY_KEY_SECRET to be configured on the server.',
          });
          return;
        }
        razorpayOrderId = sanitizeString(req.body?.razorpayOrderId, 100);
        razorpayPaymentId = sanitizeString(req.body?.razorpayPaymentId, 100);
        const razorpaySignature = sanitizeString(req.body?.razorpaySignature, 200);
        if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
          res.status(400).json({ error: 'Incomplete Razorpay payment verification details.' });
          return;
        }
        const expected = crypto
          .createHmac('sha256', keySecret)
          .update(`${razorpayOrderId}|${razorpayPaymentId}`)
          .digest('hex');
        if (!timingSafeComparePlain(expected, razorpaySignature)) {
          res.status(400).json({ error: 'Payment signature verification failed.' });
          return;
        }
        paymentStatus = 'Paid';
      }

      // Decrement product inventory
      for (const item of totals.verifiedItems) {
        const product = db.products.find((p) => p.id === item.productId);
        if (product) {
          product.stock = Math.max(0, product.stock - item.quantity);
        }
      }

      const customer = getOptionalCustomer(req);
      const now = new Date().toISOString();
      const order: Order = {
        id: `ord-${crypto.randomUUID().slice(0, 10)}`,
        orderNumber: `SLV-${Math.floor(100000 + Math.random() * 900000)}`,
        customerUid: customer?.id,
        items: totals.verifiedItems,
        shippingAddress,
        subtotal: totals.subtotal,
        discountAmount: totals.discountAmount,
        couponCode: totals.appliedCode,
        shippingFee: totals.shippingFee,
        totalAmount: totals.totalAmount,
        paymentMethod,
        paymentStatus,
        razorpayOrderId,
        razorpayPaymentId,
        status: paymentStatus === 'Paid' ? 'Confirmed' : 'Pending',
        createdAt: now,
        updatedAt: now,
      };

      db.orders.unshift(order);
      saveDb();
      res.status(201).json({ order });
    } catch (err) {
      res.status(400).json({ error: err instanceof Error ? err.message : 'Unable to place order.' });
    }
  });

  // Contact Inquiry
  app.post('/api/contact', (req, res) => {
    const name = sanitizeString(req.body?.name, 80);
    const email = sanitizeString(req.body?.email, 120);
    const phone = sanitizeString(req.body?.phone, 25);
    const subject = sanitizeString(req.body?.subject, 120);
    const message = sanitizeString(req.body?.message, 1500);
    if (!name || !email || !email.includes('@') || !message) {
      res.status(400).json({ error: 'Please fill in your name, valid email, and message.' });
      return;
    }
    const inquiry: ContactInquiry = {
      id: `inq-${crypto.randomUUID().slice(0, 8)}`,
      name,
      email,
      phone,
      subject: subject || 'Store Inquiry',
      message,
      createdAt: new Date().toISOString(),
    };
    db.inquiries.unshift(inquiry);
    saveDb();
    res.status(201).json({ ok: true });
  });

  // Newsletter Subscription
  app.post('/api/newsletter', (req, res) => {
    const email = sanitizeString(req.body?.email, 120).toLowerCase();
    if (!email || !email.includes('@')) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!db.subscribers.some((s) => s.email === email)) {
      db.subscribers.unshift({
        id: `sub-${crypto.randomUUID().slice(0, 8)}`,
        email,
        createdAt: new Date().toISOString(),
      });
      saveDb();
    }
    res.status(201).json({ ok: true });
  });

  // Admin Auth Status, First-Run Claim & Login
  app.get('/api/admin/status', (_req, res) => {
    const envConfigured = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const hasSavedHash = Boolean(db.adminAuth.passwordHash);
    res.json({
      envConfigured,
      needsSetup: !envConfigured && !hasSavedHash,
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    const envPass = process.env.ADMIN_PASSCODE?.trim();
    if (envPass || db.adminAuth.passwordHash) {
      res.status(409).json({ error: 'Admin access is already configured. Please sign in.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 6) {
      res.status(400).json({ error: 'Please choose an admin password of at least 6 characters.' });
      return;
    }
    db.adminAuth.passwordHash = hashPassword(password);
    saveDb();
    const token = signToken({
      sub: 'admin',
      role: 'admin',
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    const envPass = process.env.ADMIN_PASSCODE?.trim();

    let authorized = false;
    if (envPass) {
      authorized = timingSafeComparePlain(password, envPass);
    } else if (db.adminAuth.passwordHash) {
      authorized = verifyPassword(password, db.adminAuth.passwordHash);
    } else {
      res.status(400).json({ error: 'Admin password has not been claimed yet.' });
      return;
    }

    if (!authorized) {
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }
    const token = signToken({
      sub: 'admin',
      role: 'admin',
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });
    res.json({ token });
  });

  // Admin Protected Routes
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    res.json({
      orders: db.orders,
      coupons: db.coupons,
      inquiries: db.inquiries,
      subscribers: db.subscribers,
      categories: db.categories,
      products: db.products,
      settings: db.settings,
      razorpayConfigured: isRazorpayConfigured(),
    });
  });

  // Upload Product / Banner Image (Safe base64 image payload -> public/uploads/)
  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl : '';
    const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPEG, or WebP images are supported.' });
      return;
    }
    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'Image file must be 5 MB or smaller.' });
      return;
    }
    const fileName = `silvora-${Date.now()}-${crypto.randomUUID().slice(0, 6)}.${ext}`;
    const dest = path.resolve(UPLOADS_DIR, fileName);
    if (!dest.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload destination.' });
      return;
    }
    fs.writeFileSync(dest, buffer);
    res.status(201).json({ url: `/uploads/${fileName}` });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const body = req.body || {};
    const name = sanitizeString(body.name, 120);
    const category = sanitizeString(body.category, 80);
    const price = Math.max(1, Math.round(Number(body.price) || 0));
    const originalPrice = body.originalPrice ? Math.round(Number(body.originalPrice)) : undefined;
    if (!name || !category || !price) {
      res.status(400).json({ error: 'Product name, category, and valid price are required.' });
      return;
    }
    const images = Array.isArray(body.images)
      ? body.images.filter((u: unknown): u is string => typeof u === 'string' && isSafeImagePath(u))
      : [];
    const product: Product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      slug: `${slugify(name)}-${crypto.randomUUID().slice(0, 4)}`,
      name,
      category,
      collections: Array.isArray(body.collections)
        ? body.collections.map((c: unknown) => sanitizeString(c, 80)).filter(Boolean)
        : [],
      price,
      originalPrice: originalPrice && originalPrice > price ? originalPrice : undefined,
      description: sanitizeString(body.description, 1500),
      images: images.length > 0 ? images : ['/src/assets/images/product_silver_ring_1797156995226.jpg'],
      purity: sanitizeString(body.purity, 80) || undefined,
      weight: sanitizeString(body.weight, 40) || undefined,
      sizes: Array.isArray(body.sizes) && body.sizes.length > 0
        ? body.sizes.map((s: unknown) => sanitizeString(s, 40)).filter(Boolean)
        : ['Free Size'],
      design: (['Minimalist', 'Classic', 'Contemporary', 'Filigree', 'Statement'].includes(body.design)
        ? body.design
        : 'Minimalist') as Product['design'],
      stock: Math.max(0, Math.round(Number(body.stock) || 0)),
      isNewArrival: Boolean(body.isNewArrival),
      isBestSeller: Boolean(body.isBestSeller),
      specifications:
        body.specifications && typeof body.specifications === 'object'
          ? Object.fromEntries(
              Object.entries(body.specifications as Record<string, unknown>)
                .slice(0, 10)
                .map(([k, v]) => [sanitizeString(k, 40), sanitizeString(v, 100)])
                .filter(([k, v]) => k && v)
            )
          : {},
      createdAt: new Date().toISOString(),
    };
    db.products.unshift(product);
    saveDb();
    res.status(201).json({ product });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const existing = db.products[idx];
    const body = req.body || {};
    const price = body.price !== undefined ? Math.max(1, Math.round(Number(body.price))) : existing.price;
    const origRaw = body.originalPrice !== undefined ? Number(body.originalPrice) : existing.originalPrice;
    const images = Array.isArray(body.images)
      ? body.images.filter((u: unknown): u is string => typeof u === 'string' && isSafeImagePath(u))
      : existing.images;

    const updated: Product = {
      ...existing,
      name: sanitizeString(body.name, 120) || existing.name,
      category: sanitizeString(body.category, 80) || existing.category,
      collections: Array.isArray(body.collections)
        ? body.collections.map((c: unknown) => sanitizeString(c, 80)).filter(Boolean)
        : existing.collections,
      price,
      originalPrice: origRaw && origRaw > price ? Math.round(origRaw) : undefined,
      description: body.description !== undefined ? sanitizeString(body.description, 1500) : existing.description,
      images: images.length > 0 ? images : existing.images,
      purity: body.purity !== undefined ? sanitizeString(body.purity, 80) || undefined : existing.purity,
      weight: body.weight !== undefined ? sanitizeString(body.weight, 40) || undefined : existing.weight,
      sizes: Array.isArray(body.sizes) && body.sizes.length > 0
        ? body.sizes.map((s: unknown) => sanitizeString(s, 40)).filter(Boolean)
        : existing.sizes,
      design: (['Minimalist', 'Classic', 'Contemporary', 'Filigree', 'Statement'].includes(body.design)
        ? body.design
        : existing.design) as Product['design'],
      stock: body.stock !== undefined ? Math.max(0, Math.round(Number(body.stock))) : existing.stock,
      isNewArrival: body.isNewArrival !== undefined ? Boolean(body.isNewArrival) : existing.isNewArrival,
      isBestSeller: body.isBestSeller !== undefined ? Boolean(body.isBestSeller) : existing.isBestSeller,
      specifications:
        body.specifications && typeof body.specifications === 'object'
          ? Object.fromEntries(
              Object.entries(body.specifications as Record<string, unknown>)
                .slice(0, 10)
                .map(([k, v]) => [sanitizeString(k, 40), sanitizeString(v, 100)])
                .filter(([k, v]) => k && v)
            )
          : existing.specifications,
    };
    db.products[idx] = updated;
    saveDb();
    res.json({ product: updated });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    db.products = db.products.filter((p) => p.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  // Categories
  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const name = sanitizeString(req.body?.name, 80);
    const description = sanitizeString(req.body?.description, 240);
    if (!name) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const category: CategoryItem = {
      id: `cat-${crypto.randomUUID().slice(0, 6)}`,
      name,
      slug: slugify(name),
      description,
      featured: Boolean(req.body?.featured),
    };
    db.categories.push(category);
    saveDb();
    res.status(201).json({ category });
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    db.categories = db.categories.filter((c) => c.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  // Orders Management
  app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const allowed: OrderStatus[] = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
    const status = req.body?.status as OrderStatus;
    if (!allowed.includes(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    order.status = status;
    order.updatedAt = new Date().toISOString();
    saveDb();
    res.json({ order });
  });

  // Coupons Management
  app.post('/api/admin/coupons', requireAdmin, (req, res) => {
    const code = sanitizeString(req.body?.code, 30).toUpperCase();
    const discountType = req.body?.discountType === 'flat' ? 'flat' : 'percentage';
    const value = Math.max(1, Math.round(Number(req.body?.value) || 0));
    const minOrder = Math.max(0, Math.round(Number(req.body?.minOrder) || 0));
    const description = sanitizeString(req.body?.description, 160);
    if (!code || !value) {
      res.status(400).json({ error: 'Coupon code and discount value are required.' });
      return;
    }
    if (discountType === 'percentage' && value > 90) {
      res.status(400).json({ error: 'Percentage discount cannot exceed 90%.' });
      return;
    }
    const coupon: Coupon = {
      id: `coup-${crypto.randomUUID().slice(0, 6)}`,
      code,
      discountType,
      value,
      minOrder,
      active: true,
      description: description || `${discountType === 'percentage' ? `${value}%` : `₹${value}`} off`,
    };
    db.coupons.unshift(coupon);
    saveDb();
    res.status(201).json({ coupon });
  });

  app.patch('/api/admin/coupons/:id', requireAdmin, (req, res) => {
    const coupon = db.coupons.find((c) => c.id === req.params.id);
    if (!coupon) {
      res.status(404).json({ error: 'Coupon not found.' });
      return;
    }
    coupon.active = req.body?.active !== undefined ? Boolean(req.body.active) : !coupon.active;
    saveDb();
    res.json({ coupon });
  });

  app.delete('/api/admin/coupons/:id', requireAdmin, (req, res) => {
    db.coupons = db.coupons.filter((c) => c.id !== req.params.id);
    saveDb();
    res.json({ ok: true });
  });

  // Storefront Banners & Settings
  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const body = req.body || {};
    db.settings = {
      heroHeadline: sanitizeString(body.heroHeadline, 100) || db.settings.heroHeadline,
      heroSubheading: sanitizeString(body.heroSubheading, 140) || db.settings.heroSubheading,
      heroVideoUrl:
        typeof body.heroVideoUrl === 'string' && (!body.heroVideoUrl || isSafeImagePath(body.heroVideoUrl))
          ? body.heroVideoUrl.trim()
          : db.settings.heroVideoUrl,
      heroPosterImage:
        typeof body.heroPosterImage === 'string' && isSafeImagePath(body.heroPosterImage)
          ? body.heroPosterImage.trim()
          : db.settings.heroPosterImage,
      codEnabled: body.codEnabled !== undefined ? Boolean(body.codEnabled) : db.settings.codEnabled,
      freeShippingThreshold:
        body.freeShippingThreshold !== undefined
          ? Math.max(0, Math.round(Number(body.freeShippingThreshold)))
          : db.settings.freeShippingThreshold,
      standardShippingFee:
        body.standardShippingFee !== undefined
          ? Math.max(0, Math.round(Number(body.standardShippingFee)))
          : db.settings.standardShippingFee,
      collections: Array.isArray(body.collections) ? body.collections : db.settings.collections,
    };
    saveDb();
    res.json({ settings: db.settings });
  });

  // Vite dev middleware or static production build
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Silvora server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
