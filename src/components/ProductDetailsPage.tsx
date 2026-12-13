import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Heart, Minus, Plus, ShieldCheck, Star, Truck, ZoomIn } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { calcDiscountPercent, formatINR } from '../utils/format.ts';
import { ProductCard } from './ProductCard.tsx';
import type { Review } from '../types.ts';

export function ProductDetailsPage({ slug }: { slug: string }) {
  const {
    products,
    reviews,
    addReviewLocal,
    addToCart,
    navigate,
    toggleWishlist,
    isWishlisted,
    settings,
    showToast,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug || p.id === slug) || products[0],
    [products, slug]
  );

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });

  // Review submission state
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedImage(0);
      setSelectedSize(product.sizes[0] || 'Free Size');
      setQuantity(1);
      setIsZoomed(false);
    }
  }, [product?.id]);

  if (!product) {
    return (
      <div className="max-w-[1440px] mx-auto px-6 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#1C1B19] mb-4">Product Not Found</h1>
        <button
          type="button"
          onClick={() => navigate('/shop')}
          className="px-6 py-3 bg-[#1C1B19] text-[#FAF8F5] text-xs uppercase tracking-[0.12em] cursor-pointer"
        >
          Return to Shop
        </button>
      </div>
    );
  }

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const averageRating =
    productReviews.length > 0
      ? (productReviews.reduce((acc, r) => acc + r.rating, 0) / productReviews.length).toFixed(1)
      : null;

  const relatedProducts = products
    .filter((p) => p.id !== product.id && (p.category === product.category || p.design === product.design))
    .slice(0, 3);

  const wishlisted = isWishlisted(product.id);
  const discountPct = calcDiscountPercent(product.price, product.originalPrice);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleBuyNow = () => {
    addToCart(product, selectedSize, quantity, false);
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !reviewComment.trim()) {
      showToast('Please enter your name and review comment.', 'error');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorName,
          rating,
          title: reviewTitle,
          comment: reviewComment,
        }),
      });
      const data = (await res.json()) as { review?: Review; error?: string };
      if (!res.ok || !data.review) {
        showToast(data.error || 'Could not submit review.', 'error');
        return;
      }
      addReviewLocal(data.review);
      setAuthorName('');
      setReviewTitle('');
      setReviewComment('');
      setRating(5);
      showToast('Thank you for sharing your review.');
    } catch {
      showToast('Network error submitting review.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 pb-28 lg:pb-16">
      {/* Breadcrumb */}
      <button
        type="button"
        onClick={() => navigate('/shop')}
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.12em] text-[#6E6A64] hover:text-[#1C1B19] mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Jewellery Collection
      </button>

      {/* Main Split: Sticky Left Gallery + Sticky Right Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Gallery */}
        <div className="lg:col-span-7 lg:sticky lg:top-24 space-y-4">
          <div
            onClick={() => setIsZoomed((z) => !z)}
            onMouseMove={handleMouseMove}
            onMouseLeave={() => setIsZoomed(false)}
            className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1ECE3] border border-[#E6E0D6] cursor-zoom-in"
          >
            <img
              src={product.images[selectedImage] || product.images[0]}
              alt={product.name}
              referrerPolicy="no-referrer"
              style={
                isZoomed
                  ? {
                      transform: 'scale(1.85)',
                      transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    }
                  : undefined
              }
              className="w-full h-full object-cover transition-transform duration-200 ease-out"
            />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#FAF8F5]/90 text-[11px] text-[#1C1B19]">
              <ZoomIn className="w-3.5 h-3.5" />
              {isZoomed ? 'Click to reset zoom' : 'Click image to zoom'}
            </span>
          </div>

          {product.images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {product.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  type="button"
                  onClick={() => {
                    setSelectedImage(i);
                    setIsZoomed(false);
                  }}
                  className={`aspect-[4/3] overflow-hidden border transition-opacity cursor-pointer ${
                    i === selectedImage
                      ? 'border-[#1C1B19] opacity-100'
                      : 'border-[#E6E0D6] opacity-65 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#6E6A64] mb-2">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>{product.design}</span>
              {averageRating && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1C1B19] font-medium">
                    ★ {averageRating} ({productReviews.length})
                  </span>
                </>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19] leading-tight mb-4">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-semibold text-[#1C1B19]">
                {formatINR(product.price)}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <>
                  <span className="text-base text-[#8C867E] line-through">
                    {formatINR(product.originalPrice)}
                  </span>
                  {discountPct !== null && (
                    <span className="text-xs font-medium text-[#1C1B19] bg-[#E8DFD1] px-2 py-0.5">
                      Save {discountPct}%
                    </span>
                  )}
                </>
              )}
            </div>
            <p className="text-xs text-[#6E6A64] mt-1">Inclusive of all taxes</p>
          </div>

          <p className="text-[15px] text-[#4B4742] leading-relaxed">{product.description}</p>

          {/* Verified Purity & Weight (shown only when present) */}
          {(product.purity || product.weight) && (
            <div className="grid grid-cols-2 gap-4 py-4 border-y border-[#E6E0D6]">
              {product.purity && (
                <div>
                  <span className="block text-[11px] uppercase tracking-[0.1em] text-[#6E6A64]">
                    Silver Purity
                  </span>
                  <span className="text-sm font-medium text-[#1C1B19]">{product.purity}</span>
                </div>
              )}
              {product.weight && (
                <div>
                  <span className="block text-[11px] uppercase tracking-[0.1em] text-[#6E6A64]">
                    Approximate Weight
                  </span>
                  <span className="text-sm font-medium text-[#1C1B19] tabular-nums">
                    {product.weight}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Available Sizes */}
          {product.sizes.length > 0 && (
            <div>
              <span className="block text-xs uppercase tracking-[0.12em] text-[#6E6A64] mb-2.5">
                Select Size
              </span>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                      selectedSize === size
                        ? 'bg-[#1C1B19] text-[#FAF8F5] border-[#1C1B19]'
                        : 'border-[#D6C7B2] text-[#1C1B19] hover:border-[#1C1B19]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Stock & Quantity */}
          <div className="flex items-center justify-between gap-4">
            <div>
              <span className="block text-xs uppercase tracking-[0.12em] text-[#6E6A64] mb-2">
                Quantity
              </span>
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
                  onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                  aria-label="Increase quantity"
                  className="p-2.5 text-[#1C1B19] hover:bg-[#EFEAE2] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="text-right">
              <span className="block text-xs uppercase tracking-[0.12em] text-[#6E6A64] mb-1">
                Availability
              </span>
              <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1C1B19]">
                <Check className="w-4 h-4 text-[#4B4742]" />
                {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
              </span>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex gap-3">
              <button
                type="button"
                disabled={product.stock === 0}
                onClick={() => addToCart(product, selectedSize, quantity, true)}
                className="flex-1 py-4 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#34312D] transition-colors cursor-pointer disabled:opacity-50"
              >
                {product.stock === 0 ? 'Sold Out' : 'Add to Cart'}
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Save to wishlist"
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
              disabled={product.stock === 0}
              onClick={handleBuyNow}
              className="w-full py-4 border border-[#1C1B19] text-[#1C1B19] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#E8DFD1] transition-colors cursor-pointer disabled:opacity-50"
            >
              Buy Now
            </button>
          </div>

          {/* Delivery Information */}
          <div className="bg-[#F4EFE6] border border-[#E6E0D6] p-4 space-y-2.5 text-xs text-[#4B4742]">
            <div className="flex items-start gap-2.5">
              <Truck className="w-4 h-4 text-[#1C1B19] shrink-0 mt-0.5" strokeWidth={1.6} />
              <span>
                Complimentary insured shipping across India on orders of{' '}
                {formatINR(settings.freeShippingThreshold)} or more. Dispatched from our Chowk,
                Lucknow boutique within 1–2 business days.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-[#1C1B19] shrink-0 mt-0.5" strokeWidth={1.6} />
              <span>
                {settings.codEnabled
                  ? 'Cash on Delivery & encrypted digital checkout supported.'
                  : 'Encrypted digital checkout supported.'}
              </span>
            </div>
          </div>

          {/* Product Specifications */}
          {Object.keys(product.specifications).length > 0 && (
            <div className="pt-4 border-t border-[#E6E0D6]">
              <h2 className="font-serif text-xl text-[#1C1B19] mb-3">Specifications</h2>
              <dl className="divide-y divide-[#EFEAE2] text-sm">
                {Object.entries(product.specifications).map(([key, val]) => (
                  <div key={key} className="py-2.5 flex justify-between gap-4">
                    <dt className="text-[#6E6A64]">{key}</dt>
                    <dd className="text-[#1C1B19] font-medium text-right">{val}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {/* Customer Reviews & Ratings (Authentic User-Submitted Only) */}
      <section className="mt-20 pt-14 border-t border-[#E6E0D6]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5">
            <p className="text-[11px] uppercase tracking-[0.16em] text-[#6E6A64] mb-2">
              Customer Feedback
            </p>
            <h2 className="font-serif text-3xl text-[#1C1B19] mb-3">Reviews & Ratings</h2>
            <p className="text-sm text-[#6E6A64] mb-6">
              {productReviews.length > 0
                ? `${productReviews.length} verified customer ${productReviews.length === 1 ? 'review' : 'reviews'} for this piece.`
                : 'No customer reviews have been posted for this piece yet. Share your experience if you own it.'}
            </p>

            <form
              onSubmit={handleReviewSubmit}
              className="border border-[#E6E0D6] bg-[#F4EFE6]/45 p-6 space-y-4"
            >
              <h3 className="font-serif text-xl text-[#1C1B19]">Write a Review</h3>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1.5">
                  Rating
                </label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1 text-[#1C1B19] cursor-pointer"
                    >
                      <Star
                        className="w-5 h-5"
                        fill={star <= rating ? 'currentColor' : 'none'}
                        strokeWidth={1.5}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                  Your Name
                </label>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Summary of your experience"
                  className="w-full px-3 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1">
                  Review
                </label>
                <textarea
                  rows={3}
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share thoughts on finish, fit, and packaging..."
                  className="w-full px-3 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full py-3 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.12em] uppercase hover:bg-[#34312D] transition-colors cursor-pointer disabled:opacity-50"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {productReviews.length === 0 ? (
              <div className="border border-dashed border-[#D6C7B2] p-10 text-center text-sm text-[#6E6A64]">
                Customer reviews submitted for {product.name} will appear here.
              </div>
            ) : (
              productReviews.map((rev) => (
                <article key={rev.id} className="border border-[#E6E0D6] p-6 bg-[#FAF8F5]">
                  <div className="flex items-center justify-between gap-4 mb-2">
                    <div className="flex items-center gap-1 text-[#1C1B19]">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className="w-3.5 h-3.5"
                          fill={i < rev.rating ? 'currentColor' : 'none'}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-[#8C867E]">
                      {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <h4 className="font-serif text-lg text-[#1C1B19] mb-1">{rev.title}</h4>
                  <p className="text-sm text-[#4B4742] leading-relaxed mb-2">{rev.comment}</p>
                  <p className="text-xs text-[#6E6A64]">By {rev.authorName}</p>
                </article>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#E6E0D6]">
          <div className="flex items-end justify-between mb-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.16em] text-[#6E6A64] mb-1">
                Complementary Pieces
              </p>
              <h2 className="font-serif text-3xl text-[#1C1B19]">You May Also Admire</h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('/shop')}
              className="text-xs uppercase tracking-[0.12em] text-[#1C1B19] underline underline-offset-4 cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky Bottom Purchase Bar on Mobile */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-md border-t border-[#E6E0D6] px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs text-[#6E6A64] truncate max-w-[160px]">{product.name}</p>
          <p className="text-sm font-semibold text-[#1C1B19] tabular-nums">
            {formatINR(product.price)}
          </p>
        </div>
        <button
          type="button"
          disabled={product.stock === 0}
          onClick={() => addToCart(product, selectedSize, quantity, true)}
          className="px-5 py-2.5 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer disabled:opacity-50"
        >
          {product.stock === 0 ? 'Sold Out' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
