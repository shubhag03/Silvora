import { useEffect, useState } from 'react';
import { LogOut, Package, Search, Shield } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import type { CustomerUser, Order } from '../types.ts';
import { formatINR } from '../utils/format.ts';

export function AccountPage() {
  const {
    customerUser,
    customerToken,
    setCustomerSession,
    navigate,
    showToast,
  } = useStore();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  const [orders, setOrders] = useState<Order[]>([]);
  const [trackOrderNum, setTrackOrderNum] = useState('');
  const [trackContact, setTrackContact] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [trackError, setTrackError] = useState('');

  useEffect(() => {
    if (!customerToken) {
      setOrders([]);
      return;
    }
    fetch('/api/customers/orders', {
      headers: { Authorization: `Bearer ${customerToken}` },
    })
      .then((r) => r.json())
      .then((data: { orders?: Order[] }) => {
        if (Array.isArray(data.orders)) setOrders(data.orders);
      })
      .catch(() => {});
  }, [customerToken]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/customers/login' : '/api/customers/register';
      const body = mode === 'login' ? { email, password } : { name, email, phone, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as { token?: string; user?: CustomerUser; error?: string };
      if (!res.ok || !data.token || !data.user) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setCustomerSession(data.token, data.user);
      showToast(`Welcome, ${data.user.name}.`);
    } catch {
      setAuthError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleTrackOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError('');
    setTrackedOrder(null);
    try {
      const res = await fetch('/api/orders/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber: trackOrderNum, contact: trackContact }),
      });
      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        setTrackError(data.error || 'Order not found.');
        return;
      }
      setTrackedOrder(data.order);
    } catch {
      setTrackError('Unable to check order status right now.');
    }
  };

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-8 border-b border-[#E6E0D6] mb-10">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6A64] mb-1">
            Silvora Client Services
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
            {customerUser ? `Welcome, ${customerUser.name}` : 'Account & Order Tracking'}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => navigate('/admin')}
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-[#4B4742] hover:text-[#1C1B19] border border-[#D6C7B2] px-4 py-2 cursor-pointer self-start sm:self-auto"
        >
          <Shield className="w-3.5 h-3.5" />
          Store Admin Dashboard
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Customer Auth or Profile */}
        <div className="lg:col-span-6">
          {customerUser ? (
            <div className="border border-[#E6E0D6] bg-[#FAF8F5] p-6 sm:p-8 space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl text-[#1C1B19] mb-1">Profile Details</h2>
                  <p className="text-sm text-[#4B4742]">{customerUser.email}</p>
                  {customerUser.phone && (
                    <p className="text-sm text-[#6E6A64] tabular-nums">{customerUser.phone}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setCustomerSession(null, null)}
                  className="inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.1em] text-[#6E6A64] hover:text-[#1C1B19] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>

              <div className="pt-4 border-t border-[#E6E0D6]">
                <h3 className="font-serif text-xl text-[#1C1B19] mb-4">Your Order History</h3>
                {orders.length === 0 ? (
                  <p className="text-sm text-[#6E6A64]">No orders found for this account yet.</p>
                ) : (
                  <div className="space-y-4">
                    {orders.map((order) => (
                      <div key={order.id} className="border border-[#E6E0D6] p-4 bg-[#F4EFE6]/45">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-sm font-semibold text-[#1C1B19] tabular-nums">
                            {order.orderNumber}
                          </span>
                          <span className="text-xs font-medium text-[#1C1B19]">
                            Status: {order.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#6E6A64] mb-2">
                          {new Date(order.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}{' '}
                          · {order.items.length} item(s) · {formatINR(order.totalAmount)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="border border-[#E6E0D6] bg-[#FAF8F5] p-6 sm:p-8 space-y-6">
              <div className="flex gap-4 border-b border-[#E6E0D6] pb-3">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setAuthError('');
                  }}
                  className={`text-sm font-medium pb-1 cursor-pointer ${
                    mode === 'login'
                      ? 'text-[#1C1B19] border-b-2 border-[#1C1B19]'
                      : 'text-[#6E6A64]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setAuthError('');
                  }}
                  className={`text-sm font-medium pb-1 cursor-pointer ${
                    mode === 'register'
                      ? 'text-[#1C1B19] border-b-2 border-[#1C1B19]'
                      : 'text-[#6E6A64]'
                  }`}
                >
                  Create Account
                </button>
              </div>

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                {mode === 'register' && (
                  <>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                        Mobile Number
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
                  />
                </div>

                {authError && <p className="text-xs text-red-700">{authError}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#34312D] transition-colors cursor-pointer"
                >
                  {loading
                    ? 'Please wait...'
                    : mode === 'login'
                      ? 'Sign In'
                      : 'Create Silvora Account'}
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Right: Guest Order Tracking */}
        <div className="lg:col-span-6">
          <div className="border border-[#E6E0D6] bg-[#F4EFE6]/55 p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5">
              <Package className="w-5 h-5 text-[#1C1B19]" strokeWidth={1.6} />
              <h2 className="font-serif text-2xl text-[#1C1B19]">Track an Order</h2>
            </div>
            <p className="text-sm text-[#4B4742]">
              Check the real-time status of any order using your Order ID (e.g., SLV-123456) and
              your email or mobile number.
            </p>

            <form onSubmit={handleTrackOrder} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                  Order Number
                </label>
                <input
                  type="text"
                  required
                  value={trackOrderNum}
                  onChange={(e) => setTrackOrderNum(e.target.value)}
                  placeholder="SLV-XXXXXX"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none uppercase"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                  Email or Mobile Number
                </label>
                <input
                  type="text"
                  required
                  value={trackContact}
                  onChange={(e) => setTrackContact(e.target.value)}
                  placeholder="Email or 10-digit mobile"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
                />
              </div>
              {trackError && <p className="text-xs text-red-700">{trackError}</p>}
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 border border-[#1C1B19] text-[#1C1B19] text-xs font-semibold tracking-[0.12em] uppercase hover:bg-[#1C1B19] hover:text-[#FAF8F5] transition-colors cursor-pointer"
              >
                <Search className="w-3.5 h-3.5" />
                Check Status
              </button>
            </form>

            {trackedOrder && (
              <div className="mt-4 p-5 bg-[#FAF8F5] border border-[#D6C7B2] space-y-2 text-sm">
                <div className="flex justify-between font-semibold text-[#1C1B19]">
                  <span>{trackedOrder.orderNumber}</span>
                  <span>Status: {trackedOrder.status}</span>
                </div>
                <p className="text-xs text-[#6E6A64]">
                  Payment: {trackedOrder.paymentStatus} · Total:{' '}
                  <span className="tabular-nums">{formatINR(trackedOrder.totalAmount)}</span>
                </p>
                <p className="text-xs text-[#4B4742]">
                  Destination: {trackedOrder.shippingAddress.city},{' '}
                  {trackedOrder.shippingAddress.state}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
