import { Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { ProductCard } from './ProductCard.tsx';

export function WishlistPage() {
  const { products, wishlist, navigate } = useStore();
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
      <div className="pb-8 border-b border-[#E6E0D6] mb-10">
        <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6A64] mb-1">
          Personal Curation
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
          Saved Wishlist ({savedProducts.length})
        </h1>
      </div>

      {savedProducts.length === 0 ? (
        <div className="py-20 text-center border border-[#E6E0D6] bg-[#F4EFE6]/45 p-8">
          <Heart className="w-10 h-10 text-[#C9CDD3] mx-auto mb-4" strokeWidth={1.3} />
          <h2 className="font-serif text-2xl text-[#1C1B19] mb-2">
            Your wishlist is currently empty
          </h2>
          <p className="text-sm text-[#6E6A64] mb-6 max-w-md mx-auto">
            Tap the heart icon on any silver ring, necklace, or bracelet to keep track of your
            favourite designs.
          </p>
          <button
            type="button"
            onClick={() => navigate('/shop')}
            className="px-7 py-3.5 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.14em] uppercase cursor-pointer"
          >
            Discover Jewellery
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {savedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
