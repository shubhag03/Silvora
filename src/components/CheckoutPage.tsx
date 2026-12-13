import { useState } from 'react';
import { CheckCircle2, CreditCard, Lock, ShieldCheck, Smartphone, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import type { Order, PaymentMethod } from '../types.ts';
import { formatINR, trackEvent } from '../utils/format.ts';

interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if ((window as unknown as { Razorpay?: unknown }).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CheckoutPage() {
  const {
    cart,
    cartSubtotal,
    couponDiscount,
    appliedCoupon,
    shippingFee,
    finalPayable,
    settings,
    razorpayConfigured,
    customerUser,
    customerToken,
    clearCart,
    refreshStorefront,
    lastPlacedOrder,
    setLastPlacedOrder,
    navigate,
    showToast,
  } = useStore();

  const [customerName, setCustomerName] = useState(customerUser?.name || '');
  const [mobile, setMobile] = useState(customerUser?.phone || '');
  const [email, setEmail] = useState(customerUser?.email || '');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    settings.codEnabled ? 'cod' : 'razorpay_upi'
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (lastPlacedOrder && cart.length === 0) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="border border-[#E6E0D6] bg-[#FAF8F5] p-8 sm:p-12">
          <div className="flex items-center gap-3 mb-4">
            <CheckCircle2 className="w-7 h-7 text-[#1C1B19]" strokeWidth={1.6} />
            <p className="text-xs uppercase tracking-[0.16em] text-[#6E6A64]">
              Order Confirmed
            </p>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1C1B19] mb-2">
            Thank You, {lastPlacedOrder.shippingAddress.customerName}
          </h1>
          <p className="text-sm text-[#4B4742] mb-8">
            Your order <strong className="text-[#1C1B19]">{lastPlacedOrder.orderNumber}</strong>{' '}
            has been recorded and is now{' '}
            <span className="font-medium text-[#1C1B19]">{lastPlacedOrder.status}</span>.
          </p>

          <div className="border-y border-[#E6E0D6] py-6 space-y-4 mb-6">
            {lastPlacedOrder.items.map((item) => (
              <div
                key={`${item.productId}-${item.size}`}
                className="flex items-center justify-between gap-4 text-sm"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 object-cover border border-[#E6E0D6]"
                  />
                  <div>
                    <p className="font-medium text-[#1C1B19]">{item.name}</p>
                    <p className="text-xs text-[#6E6A64]">
                      Size: {item.size} · Qty: {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-medium tabular-nums">
                  {formatINR(item.unitPrice * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm mb-8">
            <div>
              <h2 className="text-xs uppercase tracking-[0.12em] text-[#6E6A64] mb-1.5">
                Delivery Address
              </h2>
              <p className="text-[#1C1B19]">{lastPlacedOrder.shippingAddress.customerName}</p>
              <p className="text-[#4B4742]">{lastPlacedOrder.shippingAddress.addressLine}</p>
              <p className="text-[#4B4742]">
                {lastPlacedOrder.shippingAddress.city}, {lastPlacedOrder.shippingAddress.state} -{' '}
                {lastPlacedOrder.shippingAddress.pinCode}
              </p>
              <p className="text-[#4B4742] mt-1 tabular-nums">
                Mobile: {lastPlacedOrder.shippingAddress.mobile}
              </p>
            </div>
            <div className="space-y-1.5 sm:text-right">
              <h2 className="text-xs uppercase tracking-[0.12em] text-[#6E6A64] mb-1.5">
                Payment Summary
              </h2>
              <p className="text-[#4B4742] tabular-nums">
                Subtotal: {formatINR(lastPlacedOrder.subtotal)}
              </p>
              {lastPlacedOrder.discountAmount > 0 && (
                <p className="text-[#1C1B19] tabular-nums">
                  Discount: -{formatINR(lastPlacedOrder.discountAmount)}
                </p>
              )}
              <p className="text-[#4B4742] tabular-nums">
                Shipping:{' '}
                {lastPlacedOrder.shippingFee === 0
                  ? 'Complimentary'
                  : formatINR(lastPlacedOrder.shippingFee)}
              </p>
              <p className="text-base font-semibold text-[#1C1B19] pt-1 tabular-nums">
                Total ({lastPlacedOrder.paymentStatus}): {formatINR(lastPlacedOrder.totalAmount)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setLastPlacedOrder(null);
                navigate('/shop');
              }}
              className="px-6 py-3 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer"
            >
              Continue Shopping
            </button>
            <button
              type="button"
              onClick={() => navigate('/account')}
              className="px-6 py-3 border border-[#1C1B19] text-[#1C1B19] text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer"
            >
              Track Order
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (cart.length === 0) {
    return (
      <section className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#1C1B19] mb-3">Your Bag Is Empty</h1>
        <p className="text-sm text-[#6E6A64] mb-6">
          Add silver jewellery pieces to your bag before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-7 py-3.5 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer"
        >
          Browse Collection
        </button>
      </section>
    );
  }

  const placeOrderRequest = async (razorpayPayload?: RazorpaySuccessResponse) => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (customerToken) headers.Authorization = `Bearer ${customerToken}`;

    const res = await fetch('/api/orders', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        items: cart.map((i) => ({ productId: i.productId, size: i.size, quantity: i.quantity })),
        couponCode: appliedCoupon?.code,
        shippingAddress: {
          customerName,
          mobile,
          email,
          addressLine,
          city,
          state: stateName,
          pinCode,
        },
        paymentMethod,
        razorpayOrderId: razorpayPayload?.razorpay_order_id,
        razorpayPaymentId: razorpayPayload?.razorpay_payment_id,
        razorpaySignature: razorpayPayload?.razorpay_signature,
      }),
    });
    const data = (await res.json()) as { order?: Order; error?: string };
    if (!res.ok || !data.order) {
      throw new Error(data.error || 'Could not place order.');
    }
    setLastPlacedOrder(data.order);
    clearCart();
    await refreshStorefront();
    trackEvent('purchase', {
      transaction_id: data.order.orderNumber,
      value: data.order.totalAmount,
    });
    showToast(`Order ${data.order.orderNumber} confirmed.`);
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (
      !customerName.trim() ||
      mobile.replace(/\D/g, '').length < 10 ||
      !email.includes('@') ||
      !addressLine.trim() ||
      !city.trim() ||
      !stateName.trim() ||
      !/^\d{6}$/.test(pinCode.trim())
    ) {
      setErrorMsg('Please fill all delivery fields with a valid 10-digit mobile and 6-digit PIN code.');
      return;
    }

    if (paymentMethod !== 'cod' && !razorpayConfigured) {
      setErrorMsg(
        'Online payment gateway (Razorpay) is awaiting credentials (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET). Please configure Razorpay secrets or select Cash on Delivery if enabled.'
      );
      return;
    }

    setSubmitting(true);
    try {
      if (paymentMethod === 'cod') {
        await placeOrderRequest();
        return;
      }

      // Real Razorpay Checkout Flow
      const createRes = await fetch('/api/payments/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((i) => ({ productId: i.productId, size: i.size, quantity: i.quantity })),
          couponCode: appliedCoupon?.code,
        }),
      });
      const createData = (await createRes.json()) as {
        razorpayOrderId?: string;
        keyId?: string;
        amount?: number;
        currency?: string;
        error?: string;
      };
      if (!createRes.ok || !createData.razorpayOrderId || !createData.keyId) {
        throw new Error(createData.error || 'Unable to initialize Razorpay order.');
      }

      const loaded = await loadRazorpayScript();
      if (!loaded) {
        throw new Error('Could not load Razorpay checkout script. Please check your connection.');
      }

      const RazorpayCtor = (
        window as unknown as {
          Razorpay: new (opts: Record<string, unknown>) => { open: () => void };
        }
      ).Razorpay;

      const rzp = new RazorpayCtor({
        key: createData.keyId,
        amount: createData.amount,
        currency: createData.currency || 'INR',
        name: 'Silvora',
        description: 'Fine Silver Jewellery Order',
        order_id: createData.razorpayOrderId,
        prefill: {
          name: customerName,
          email,
          contact: mobile,
        },
        theme: { color: '#1C1B19' },
        handler: async (response: RazorpaySuccessResponse) => {
          try {
            await placeOrderRequest(response);
          } catch (err) {
            setErrorMsg(err instanceof Error ? err.message : 'Order confirmation failed.');
          } finally {
            setSubmitting(false);
          }
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
          },
        },
      });
      rzp.open();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to complete checkout.');
      setSubmitting(false);
    }
  };

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-16">
      <div className="mb-8 pb-6 border-b border-[#E6E0D6]">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6A64] mb-1">
          Silvora Secure Checkout
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
          Delivery & Payment
        </h1>
      </div>

      <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Shipping & Payment Options */}
        <div className="lg:col-span-7 space-y-8">
          <div className="border border-[#E6E0D6] bg-[#FAF8F5] p-6 sm:p-8 space-y-5">
            <h2 className="font-serif text-2xl text-[#1C1B19]">1. Customer & Delivery Details</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1.5">
                  Customer Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1.5">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1.5">
                Complete Delivery Address *
              </label>
              <textarea
                rows={2}
                required
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                placeholder="House / Flat no., Street, Locality, Landmark"
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1.5">
                  City *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Lucknow"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1.5">
                  State *
                </label>
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="Uttar Pradesh"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1.5">
                  PIN Code *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="226003"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none tabular-nums"
                />
              </div>
            </div>
          </div>

          <div className="border border-[#E6E0D6] bg-[#FAF8F5] p-6 sm:p-8 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-2xl text-[#1C1B19]">2. Payment Method</h2>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#6E6A64]">
                <Lock className="w-3.5 h-3.5" />
                Razorpay Ready
              </span>
            </div>

            {!razorpayConfigured && (
              <div className="p-3.5 bg-[#F4EFE6] border border-[#D6C7B2] text-xs text-[#4B4742]">
                Online UPI / Card / Net Banking via Razorpay activates automatically once{' '}
                <code>RAZORPAY_KEY_ID</code> and <code>RAZORPAY_KEY_SECRET</code> are configured in
                server environment variables.{' '}
                {settings.codEnabled
                  ? 'Cash on Delivery is active for immediate orders.'
                  : ''}
              </div>
            )}

            <div className="space-y-3">
              {[
                {
                  id: 'razorpay_upi' as PaymentMethod,
                  label: 'UPI (GPay, PhonePe, Paytm via Razorpay)',
                  icon: Smartphone,
                },
                {
                  id: 'razorpay_card' as PaymentMethod,
                  label: 'Credit / Debit Cards (via Razorpay)',
                  icon: CreditCard,
                },
                {
                  id: 'razorpay_netbanking' as PaymentMethod,
                  label: 'Net Banking (via Razorpay)',
                  icon: ShieldCheck,
                },
              ].map((opt) => {
                const Icon = opt.icon;
                return (
                  <label
                    key={opt.id}
                    className={`flex items-center justify-between p-4 border cursor-pointer transition-colors ${
                      paymentMethod === opt.id
                        ? 'border-[#1C1B19] bg-[#F4EFE6]/60'
                        : 'border-[#E6E0D6] hover:border-[#D6C7B2]'
                    }`}
                  >
                    <span className="flex items-center gap-3 text-sm font-medium text-[#1C1B19]">
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === opt.id}
                        onChange={() => setPaymentMethod(opt.id)}
                        className="accent-[#1C1B19]"
                      />
                      <Icon className="w-4 h-4 text-[#6E6A64]" />
                      {opt.label}
                    </span>
                    <span className="text-[11px] text-[#6E6A64]">
                      {razorpayConfigured ? 'Active' : 'Needs Keys'}
                    </span>
                  </label>
                );
              })}

              {settings.codEnabled && (
                <label
                  className={`flex items-center justify-between p-4 border cursor-pointer transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-[#1C1B19] bg-[#F4EFE6]/60'
                      : 'border-[#E6E0D6] hover:border-[#D6C7B2]'
                  }`}
                >
                  <span className="flex items-center gap-3 text-sm font-medium text-[#1C1B19]">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="accent-[#1C1B19]"
                    />
                    <Truck className="w-4 h-4 text-[#6E6A64]" />
                    Cash on Delivery (Pay upon arrival)
                  </span>
                  <span className="text-[11px] text-[#1C1B19] font-medium">Available</span>
                </label>
              )}
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="border border-[#E6E0D6] bg-[#F4EFE6]/55 p-6 sm:p-8 sticky top-24 space-y-6">
            <h2 className="font-serif text-2xl text-[#1C1B19]">Order Summary</h2>

            <div className="divide-y divide-[#E6E0D6] max-h-80 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.size}`}
                  className="py-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 object-cover border border-[#D6C7B2] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-serif text-base text-[#1C1B19] truncate">{item.name}</p>
                      <p className="text-xs text-[#6E6A64]">
                        Size: {item.size} · Qty: {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-medium text-[#1C1B19] tabular-nums shrink-0">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#D6C7B2] pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-[#4B4742]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(cartSubtotal)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-[#1C1B19]">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span className="tabular-nums">-{formatINR(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4B4742]">
                <span>Shipping Charges</span>
                <span className="tabular-nums">
                  {shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between pt-3 border-t border-[#D6C7B2] text-base font-semibold text-[#1C1B19]">
                <span>Final Payable Amount</span>
                <span className="tabular-nums">{formatINR(finalPayable)}</span>
              </div>
            </div>

            {errorMsg && (
              <div className="p-3.5 bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#34312D] transition-colors cursor-pointer disabled:opacity-50"
            >
              {submitting
                ? 'Processing...'
                : paymentMethod === 'cod'
                  ? `Place Order · ${formatINR(finalPayable)}`
                  : `Pay via Razorpay · ${formatINR(finalPayable)}`}
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
