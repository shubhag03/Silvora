import { useEffect, useState } from 'react';
import { Heart, Minus, Plus, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { formatINR } from '../utils/format.ts';

export function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    navigate,
    toggleWishlist,
    isWishlisted,
  } = useStore();

  const [selectedSize, setSelectedSize] = useState('');
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (quickViewProduct) {
      setSelectedSize(quickViewProduct.sizes[0] || 'Free Size');
      setSelectedImage(0);
      setQuantity(1);
    }
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const wishlisted = isWishlisted(quickViewProduct.id);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Quick view ${quickViewProduct.name}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      <div
        className="fixed inset-0 bg-[#1C1B19]/55 backdrop-blur-[2px]"
        onClick={() => setQuickViewProduct(null)}
      />

      <div className="relative z-10 w-full max-w-4xl bg-[#FAF8F5] border border-[#E6E0D6] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col md:flex-row">
        <button
          type="button"
          onClick={() => setQuickViewProduct(null)}
          aria-label="Close quick view"
          className="absolute top-4 right-4 z-20 w-9 h-9 flex items-center justify-center bg-[#FAF8F5]/90 text-[#1C1B19] hover:bg-[#1C1B19] hover:text-[#FAF8F5] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Image Gallery */}
        <div className="md:w-1/2 bg-[#F1ECE3] flex flex-col">
          <div className="aspect-[4/3] w-full overflow-hidden">
            <img
              src={quickViewProduct.images[selectedImage] || quickViewProduct.images[0]}
              alt={quickViewProduct.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          {quickViewProduct.images.length > 1 && (
            <div className="flex gap-2 p-3 bg-[#F4EFE6] border-t border-[#E6E0D6]">
              {quickViewProduct.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={`w-16 h-12 overflow-hidden border transition-opacity cursor-pointer ${
                    i === selectedImage ? 'border-[#1C1B19] opacity-100' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Purchase Summary */}
        <div className="md:w-1/2 p-6 sm:p-8 overflow-y-auto flex flex-col justify-between gap-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#6E6A64] mb-2">
              {quickViewProduct.category} · {quickViewProduct.design}
            </p>
            <h2 className="font-serif text-3xl font-medium text-[#1C1B19] mb-3">
              {quickViewProduct.name}
            </h2>

            <div className="flex items-baseline gap-3 mb-4 tabular-nums">
              <span className="text-xl font-semibold text-[#1C1B19]">
                {formatINR(quickViewProduct.price)}
              </span>
              {quickViewProduct.originalPrice && quickViewProduct.originalPrice > quickViewProduct.price && (
                <span className="text-sm text-[#8C867E] line-through">
                  {formatINR(quickViewProduct.originalPrice)}
                </span>
              )}
            </div>

            <p className="text-sm text-[#4B4742] leading-relaxed mb-5">
              {quickViewProduct.description}
            </p>

            {/* Purity / Weight if verified */}
            {(quickViewProduct.purity || quickViewProduct.weight) && (
              <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#6E6A64] border-y border-[#E6E0D6] py-3 mb-5">
                {quickViewProduct.purity && <span>Purity: {quickViewProduct.purity}</span>}
                {quickViewProduct.weight && <span>Weight: {quickViewProduct.weight}</span>}
              </div>
            )}

            {/* Sizes */}
            {quickViewProduct.sizes.length > 0 && (
              <div className="mb-5">
                <span className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-2">
                  Size
                </span>
                <div className="flex flex-wrap gap-2">
                  {quickViewProduct.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-3.5 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                        selectedSize === size
                          ? 'bg-[#1C1B19] text-[#FAF8F5] border-[#1C1B19]'
                          : 'bg-transparent text-[#1C1B19] border-[#D6C7B2] hover:border-[#1C1B19]'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity & Availability */}
            <div className="flex items-center justify-between gap-4">
              <div className="inline-flex items-center border border-[#D6C7B2]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="p-2.5 text-[#1C1B19] hover:bg-[#EFEAE2] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-sm font-medium tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(quickViewProduct.stock || 1, q + 1))}
                  aria-label="Increase quantity"
                  className="p-2.5 text-[#1C1B19] hover:bg-[#EFEAE2] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              <span className="text-xs text-[#6E6A64]">
                {quickViewProduct.stock > 0
                  ? `${quickViewProduct.stock} in stock`
                  : 'Currently out of stock'}
              </span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex gap-3">
              <button
                type="button"
                disabled={quickViewProduct.stock === 0}
                onClick={() => {
                  addToCart(quickViewProduct, selectedSize, quantity, true);
                  setQuickViewProduct(null);
                }}
                className="flex-1 py-3.5 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.12em] uppercase hover:bg-[#34312D] transition-colors cursor-pointer disabled:opacity-50"
              >
                {quickViewProduct.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(quickViewProduct.id)}
                aria-label="Toggle wishlist"
                className="px-4 border border-[#D6C7B2] text-[#1C1B19] hover:border-[#1C1B19] transition-colors cursor-pointer"
              >
                <Heart
                  className="w-4 h-4"
                  strokeWidth={1.6}
                  fill={wishlisted ? 'currentColor' : 'none'}
                />
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                const slug = quickViewProduct.slug;
                setQuickViewProduct(null);
                navigate(`/product/${slug}`);
              }}
              className="w-full py-2.5 text-xs font-medium tracking-[0.1em] uppercase text-[#1C1B19] underline underline-offset-4 hover:text-[#6E6A64] cursor-pointer"
            >
              View Full Product Details
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
