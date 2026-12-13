import { useState } from 'react';
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { formatINR } from '../utils/format.ts';

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    cartSubtotal,
    appliedCoupon,
    couponDiscount,
    applyCouponCode,
    removeCoupon,
    shippingFee,
    finalPayable,
    settings,
    navigate,
  } = useStore();

  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [applying, setApplying] = useState(false);

  if (!isCartOpen) return null;

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    setApplying(true);
    setCouponError('');
    const result = await applyCouponCode(couponInput);
    setApplying(false);
    if (!result.ok) {
      setCouponError(result.error || 'Could not apply coupon.');
    } else {
      setCouponInput('');
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        className="fixed inset-0 bg-[#1C1B19]/45 backdrop-blur-[2px]"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="relative z-10 w-full max-w-md bg-[#FAF8F5] h-full shadow-2xl border-l border-[#E6E0D6] flex flex-col">
        {/* Header */}
        <div className="px-6 h-16 flex items-center justify-between border-b border-[#E6E0D6]">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-[#1C1B19]" strokeWidth={1.6} />
            <h2 className="font-serif text-2xl font-medium text-[#1C1B19]">Your Bag</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close shopping bag"
            className="p-2 text-[#1C1B19] hover:text-[#6E6A64] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping progress note */}
        {cart.length > 0 && (
          <div className="px-6 py-2.5 bg-[#F4EFE6] border-b border-[#E6E0D6] text-xs text-[#4B4742]">
            {shippingFee === 0 ? (
              <span>Your order qualifies for complimentary insured shipping.</span>
            ) : (
              <span>
                Add{' '}
                <strong className="text-[#1C1B19] tabular-nums">
                  {formatINR(settings.freeShippingThreshold - Math.max(0, cartSubtotal - couponDiscount))}
                </strong>{' '}
                more for complimentary shipping.
              </span>
            )}
          </div>
        )}

        {/* Line Items */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#C9CDD3] mb-4" strokeWidth={1.3} />
              <h3 className="font-serif text-2xl text-[#1C1B19] mb-2">Your bag is empty</h3>
              <p className="text-sm text-[#6E6A64] mb-6 max-w-xs">
                Explore our handcrafted silver rings, earrings, chains, and bracelets.
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  navigate('/shop');
                }}
                className="px-6 py-3 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={`${item.productId}-${item.size}`}
                className="flex gap-4 pb-5 border-b border-[#EFEAE2]"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-20 h-20 object-cover bg-[#F1ECE3] border border-[#E6E0D6] shrink-0"
                />
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsCartOpen(false);
                          navigate(`/product/${item.slug}`);
                        }}
                        className="font-serif text-lg leading-snug text-[#1C1B19] text-left hover:underline cursor-pointer"
                      >
                        {item.name}
                      </button>
                      <p className="text-xs text-[#6E6A64] mt-0.5">Size: {item.size}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.productId, item.size)}
                      aria-label={`Remove ${item.name}`}
                      className="text-[#8C867E] hover:text-[#1C1B19] p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center border border-[#D6C7B2]">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.productId, item.size, item.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="p-1.5 text-[#1C1B19] hover:bg-[#EFEAE2] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-3 text-xs font-medium tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.productId, item.size, item.quantity + 1)}
                        aria-label="Increase quantity"
                        className="p-1.5 text-[#1C1B19] hover:bg-[#EFEAE2] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-sm font-semibold text-[#1C1B19] tabular-nums">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary & Checkout Footer */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-[#E6E0D6] bg-[#F4EFE6]/65 space-y-4">
            {/* Coupon Input */}
            {appliedCoupon ? (
              <div className="flex items-center justify-between px-3 py-2 bg-[#FAF8F5] border border-[#D6C7B2] text-xs">
                <span className="inline-flex items-center gap-1.5 text-[#1C1B19] font-medium">
                  <Tag className="w-3.5 h-3.5" />
                  Coupon {appliedCoupon.code} applied (-{formatINR(couponDiscount)})
                </span>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-[#6E6A64] hover:text-[#1C1B19] underline cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Discount coupon code"
                    className="flex-1 px-3 py-2 text-xs bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none uppercase"
                  />
                  <button
                    type="submit"
                    disabled={applying}
                    className="px-4 py-2 border border-[#1C1B19] text-xs font-semibold uppercase tracking-[0.08em] text-[#1C1B19] hover:bg-[#1C1B19] hover:text-[#FAF8F5] transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>
                {couponError && <p className="text-xs text-red-700">{couponError}</p>}
              </form>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#4B4742]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(cartSubtotal)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-[#1C1B19]">
                  <span>Discount</span>
                  <span className="tabular-nums">-{formatINR(couponDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4B4742]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#D6C7B2] font-semibold text-[#1C1B19] text-base">
                <span>Total Payable</span>
                <span className="tabular-nums">{formatINR(finalPayable)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                navigate('/checkout');
              }}
              className="w-full py-4 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#34312D] transition-colors cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
