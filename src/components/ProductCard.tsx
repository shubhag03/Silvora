import { useState } from 'react';
import { Eye, Heart, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import type { Product } from '../types.ts';
import { calcDiscountPercent, formatINR } from '../utils/format.ts';

export function ProductCard({ product }: { product: Product }) {
  const {
    navigate,
    addToCart,
    toggleWishlist,
    isWishlisted,
    setQuickViewProduct,
  } = useStore();
  const [imgFailed, setImgFailed] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const discountPct = calcDiscountPercent(product.price, product.originalPrice);
  const primaryImage = product.images[0];
  const secondaryImage = product.images[1];

  const openDetails = () => {
    navigate(`/product/${product.slug}`);
  };

  return (
    <article className="group flex flex-col bg-[#FAF8F5] transition-transform duration-200 hover:-translate-y-0.5">
      {/* Image Frame (4:3 uniform aspect ratio) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1ECE3] border border-[#E6E0D6]">
        <button
          type="button"
          onClick={openDetails}
          aria-label={`View ${product.name}`}
          className="block w-full h-full cursor-pointer text-left"
        >
          {!imgFailed && primaryImage ? (
            <>
              <img
                src={primaryImage}
                alt={product.name}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className={`w-full h-full object-cover transition-all duration-500 ${
                  secondaryImage ? 'group-hover:opacity-0' : 'group-hover:scale-[1.03]'
                }`}
              />
              {secondaryImage && (
                <img
                  src={secondaryImage}
                  alt={`${product.name} alternate view`}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover opacity-0 transition-all duration-500 group-hover:opacity-100 group-hover:scale-[1.03]"
                />
              )}
            </>
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#F4EFE6] to-[#E8DFD1]">
              <span className="font-serif text-lg text-[#1C1B19]">{product.name}</span>
              <span className="text-xs text-[#6E6A64] mt-1">{product.category}</span>
            </div>
          )}
        </button>

        {/* Top-left subtle unboxed availability/status text */}
        {(product.stock === 0 || discountPct !== null || product.isNewArrival) && (
          <span className="absolute top-3 left-3 text-[11px] font-medium tracking-[0.08em] uppercase px-2 py-0.5 bg-[#FAF8F5]/90 text-[#1C1B19]">
            {product.stock === 0
              ? 'Out of Stock'
              : discountPct !== null
                ? `Save ${discountPct}%`
                : 'New Arrival'}
          </span>
        )}

        {/* Top-right Wishlist & Quick View */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product.id);
            }}
            aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            className="w-9 h-9 flex items-center justify-center bg-[#FAF8F5]/92 text-[#1C1B19] hover:bg-[#1C1B19] hover:text-[#FAF8F5] transition-colors cursor-pointer"
          >
            <Heart
              className="w-4 h-4"
              strokeWidth={1.6}
              fill={wishlisted ? 'currentColor' : 'none'}
            />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setQuickViewProduct(product);
            }}
            aria-label={`Quick view ${product.name}`}
            className="w-9 h-9 flex items-center justify-center bg-[#FAF8F5]/92 text-[#1C1B19] hover:bg-[#1C1B19] hover:text-[#FAF8F5] transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4" strokeWidth={1.6} />
          </button>
        </div>
      </div>

      {/* Product Details */}
      <div className="pt-4 pb-2 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.08em] text-[#6E6A64] mb-1">
            <span className="truncate">{product.category}</span>
            <span aria-hidden="true">·</span>
            <span>{product.design}</span>
          </div>
          <button
            type="button"
            onClick={openDetails}
            className="text-left font-serif text-[20px] leading-snug font-medium text-[#1C1B19] hover:text-[#6E6A64] transition-colors cursor-pointer block w-full"
          >
            {product.name}
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-[15px] font-semibold text-[#1C1B19]">
              {formatINR(product.price)}
            </span>
            {product.originalPrice && product.originalPrice > product.price && (
              <span className="text-[13px] text-[#8C867E] line-through">
                {formatINR(product.originalPrice)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock === 0}
            onClick={() => addToCart(product, product.sizes[0], 1, true)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-[11px] font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              product.stock === 0
                ? 'bg-[#E8DFD1]/60 text-[#8C867E] cursor-not-allowed'
                : 'bg-[#1C1B19] text-[#FAF8F5] hover:bg-[#34312D]'
            }`}
          >
            <ShoppingBag className="w-3.5 h-3.5" strokeWidth={1.7} />
            {product.stock === 0 ? 'Sold Out' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </article>
  );
}
