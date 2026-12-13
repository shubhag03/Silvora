import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { ProductCard } from './ProductCard.tsx';

export function FeaturedCatalogueSection() {
  const { products, goToShop } = useStore();
  const [activeTab, setActiveTab] = useState<'featured' | 'new' | 'daily'>('featured');

  const displayProducts = products
    .filter((p) => {
      if (activeTab === 'new') return p.isNewArrival;
      if (activeTab === 'daily') return p.collections.includes('Daily Wear Collection');
      return p.isBestSeller;
    })
    .slice(0, 6);

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-16 sm:py-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E6E0D6]">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6A64] mb-2">
            Curated Selection
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
            Signature Silver Pieces
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex border border-[#D6C7B2] bg-[#F4EFE6]/60 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('featured')}
              className={`px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'featured'
                  ? 'bg-[#1C1B19] text-[#FAF8F5]'
                  : 'text-[#4B4742] hover:text-[#1C1B19]'
              }`}
            >
              Best Sellers
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('new')}
              className={`px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'new'
                  ? 'bg-[#1C1B19] text-[#FAF8F5]'
                  : 'text-[#4B4742] hover:text-[#1C1B19]'
              }`}
            >
              New Arrivals
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('daily')}
              className={`px-4 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'daily'
                  ? 'bg-[#1C1B19] text-[#FAF8F5]'
                  : 'text-[#4B4742] hover:text-[#1C1B19]'
              }`}
            >
              Daily Wear
            </button>
          </div>

          <button
            type="button"
            onClick={() => goToShop({ category: 'All' })}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#1C1B19] hover:text-[#6E6A64] transition-colors cursor-pointer whitespace-nowrap"
          >
            Shop All
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="pt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
        {displayProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}

export function PremiumShowcaseSection() {
  const { settings, goToShop } = useStore();
  const collections = settings.collections;

  if (!collections || collections.length === 0) return null;

  const primary = collections[0];
  const secondary = collections.slice(1, 5);

  return (
    <section
      id="featured-collections"
      className="bg-[#F2ECE2] border-y border-[#E6E0D6] py-16 sm:py-24"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6A64] mb-2">
              Editorial Highlights
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
              Collections Crafted for Every Moment
            </h2>
          </div>
          <button
            type="button"
            onClick={() => goToShop({ category: 'All' })}
            className="text-xs font-semibold uppercase tracking-[0.14em] text-[#1C1B19] underline underline-offset-4 hover:text-[#6E6A64] cursor-pointer self-start sm:self-auto"
          >
            Explore Full Catalogue
          </button>
        </div>

        {/* Hero Feature Card: Everyday Elegance */}
        {primary && (
          <div className="relative overflow-hidden border border-[#D6C7B2] bg-[#1C1B19] group">
            <div className="aspect-[16/9] lg:aspect-[21/9] w-full overflow-hidden">
              <img
                src={primary.image}
                alt={primary.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </div>
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#141311]/85 via-[#141311]/35 to-transparent"
            />
            <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-10 lg:p-14 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="max-w-xl">
                <h3 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium text-[#FAF8F5] mb-2">
                  {primary.title}
                </h3>
                <p className="text-sm sm:text-base text-[#E6E0D6] leading-relaxed">
                  {primary.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => goToShop({ category: primary.targetCategory })}
                className="px-7 py-3.5 bg-[#FAF8F5] text-[#1C1B19] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#E8DFD1] transition-colors cursor-pointer whitespace-nowrap self-start md:self-auto shrink-0"
              >
                {primary.ctaLabel || 'SHOP NOW'}
              </button>
            </div>
          </div>
        )}

        {/* 2x2 Showcase Grid: Designed to Shine, The Silver Edit, Timeless Treasures, Jewellery for Every Occasion */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
          {secondary.map((col) => (
            <div
              key={col.id}
              className="relative overflow-hidden border border-[#D6C7B2] bg-[#1C1B19] group"
            >
              <div className="aspect-[4/3] w-full overflow-hidden">
                <img
                  src={col.image}
                  alt={col.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#141311]/85 via-[#141311]/30 to-transparent"
              />
              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                  <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#FAF8F5] mb-1.5">
                    {col.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#E6E0D6] max-w-md">{col.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => goToShop({ category: col.targetCategory })}
                  className="px-5 py-2.5 bg-[#FAF8F5] text-[#1C1B19] text-[11px] font-semibold tracking-[0.14em] uppercase hover:bg-[#E8DFD1] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto shrink-0"
                >
                  {col.ctaLabel || 'SHOP NOW'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
