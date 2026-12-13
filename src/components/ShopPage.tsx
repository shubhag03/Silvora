import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { ProductCard } from './ProductCard.tsx';
import { formatINR } from '../utils/format.ts';

const DESIGN_STYLES = ['All', 'Minimalist', 'Classic', 'Contemporary', 'Filigree', 'Statement'];

export function ShopPage() {
  const {
    products,
    categories,
    shopFilters,
    setShopFilters,
    resetShopFilters,
  } = useStore();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filteredProducts = useMemo(() => {
    const query = shopFilters.search.trim().toLowerCase();
    const result = products.filter((p) => {
      if (shopFilters.category !== 'All') {
        if (shopFilters.category === 'New Arrivals') {
          if (!p.isNewArrival && !p.collections.includes('New Arrivals')) return false;
        } else if (shopFilters.category === 'Best Sellers') {
          if (!p.isBestSeller && !p.collections.includes('Best Sellers')) return false;
        } else if (
          p.category !== shopFilters.category &&
          !p.collections.includes(shopFilters.category)
        ) {
          return false;
        }
      }
      if (shopFilters.onlyNewArrivals && !p.isNewArrival) return false;
      if (shopFilters.onlyBestSellers && !p.isBestSeller) return false;
      if (shopFilters.onlyInStock && p.stock <= 0) return false;
      if (shopFilters.design !== 'All' && p.design !== shopFilters.design) return false;
      if (p.price < shopFilters.minPrice || p.price > shopFilters.maxPrice) return false;
      if (query) {
        const hay = `${p.name} ${p.category} ${p.design} ${p.description}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    const sorted = [...result];
    if (shopFilters.sortBy === 'price_asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (shopFilters.sortBy === 'price_desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (shopFilters.sortBy === 'newest') {
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      sorted.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller));
    }
    return sorted;
  }, [products, shopFilters]);

  const FilterControls = () => (
    <div className="space-y-8">
      {/* Search inside catalogue */}
      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6A64] mb-2.5">
          Search
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-[#6E6A64] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={shopFilters.search}
            onChange={(e) => setShopFilters((f) => ({ ...f, search: e.target.value }))}
            placeholder="Rings, hoops, chains..."
            className="w-full pl-9 pr-3 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
          />
        </div>
      </div>

      {/* Jewellery Categories */}
      <div>
        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6A64] mb-3">
          Categories & Collections
        </span>
        <ul className="space-y-1.5">
          <li>
            <button
              type="button"
              onClick={() => setShopFilters((f) => ({ ...f, category: 'All' }))}
              className={`text-sm w-full text-left py-1 transition-colors cursor-pointer ${
                shopFilters.category === 'All'
                  ? 'font-semibold text-[#1C1B19] underline underline-offset-4'
                  : 'text-[#4B4742] hover:text-[#1C1B19]'
              }`}
            >
              All Jewellery
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.id}>
              <button
                type="button"
                onClick={() => setShopFilters((f) => ({ ...f, category: cat.name }))}
                className={`text-sm w-full text-left py-1 transition-colors cursor-pointer ${
                  shopFilters.category === cat.name
                    ? 'font-semibold text-[#1C1B19] underline underline-offset-4'
                    : 'text-[#4B4742] hover:text-[#1C1B19]'
                }`}
              >
                {cat.name}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Price Range */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6A64]">
            Max Price
          </span>
          <span className="text-xs font-medium text-[#1C1B19] tabular-nums">
            Up to {formatINR(shopFilters.maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={1000}
          max={25000}
          step={500}
          value={shopFilters.maxPrice}
          onChange={(e) => setShopFilters((f) => ({ ...f, maxPrice: Number(e.target.value) }))}
          className="w-full accent-[#1C1B19] cursor-pointer"
        />
        <div className="flex justify-between text-[11px] text-[#8C867E] mt-1 tabular-nums">
          <span>₹1,000</span>
          <span>₹25,000</span>
        </div>
      </div>

      {/* Design Style */}
      <div>
        <span className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E6A64] mb-2.5">
          Design Aesthetic
        </span>
        <div className="flex flex-wrap gap-1.5">
          {DESIGN_STYLES.map((style) => (
            <button
              key={style}
              type="button"
              onClick={() => setShopFilters((f) => ({ ...f, design: style }))}
              className={`px-3 py-1.5 text-xs border transition-colors cursor-pointer ${
                shopFilters.design === style
                  ? 'bg-[#1C1B19] text-[#FAF8F5] border-[#1C1B19]'
                  : 'border-[#D6C7B2] text-[#4B4742] hover:border-[#1C1B19]'
              }`}
            >
              {style}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Toggles */}
      <div className="space-y-2.5 pt-2 border-t border-[#E6E0D6]">
        <label className="flex items-center gap-2.5 text-sm text-[#1C1B19] cursor-pointer">
          <input
            type="checkbox"
            checked={shopFilters.onlyInStock}
            onChange={(e) => setShopFilters((f) => ({ ...f, onlyInStock: e.target.checked }))}
            className="accent-[#1C1B19] w-4 h-4"
          />
          In Stock Only
        </label>
        <label className="flex items-center gap-2.5 text-sm text-[#1C1B19] cursor-pointer">
          <input
            type="checkbox"
            checked={shopFilters.onlyNewArrivals}
            onChange={(e) => setShopFilters((f) => ({ ...f, onlyNewArrivals: e.target.checked }))}
            className="accent-[#1C1B19] w-4 h-4"
          />
          New Arrivals
        </label>
        <label className="flex items-center gap-2.5 text-sm text-[#1C1B19] cursor-pointer">
          <input
            type="checkbox"
            checked={shopFilters.onlyBestSellers}
            onChange={(e) => setShopFilters((f) => ({ ...f, onlyBestSellers: e.target.checked }))}
            className="accent-[#1C1B19] w-4 h-4"
          />
          Best Sellers
        </label>
      </div>

      <button
        type="button"
        onClick={resetShopFilters}
        className="w-full py-2.5 border border-[#D6C7B2] text-xs uppercase tracking-[0.1em] text-[#1C1B19] hover:border-[#1C1B19] transition-colors cursor-pointer"
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      {/* Header & Sort Bar */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-[#E6E0D6]">
        <div>
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6A64] mb-2">
            Silvora Collection
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
            {shopFilters.category === 'All' ? 'All Silver Jewellery' : shopFilters.category}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-[#6E6A64] tabular-nums">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'piece' : 'pieces'}
          </span>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 border border-[#D6C7B2] text-xs font-medium text-[#1C1B19] cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>

          <select
            aria-label="Sort products"
            value={shopFilters.sortBy}
            onChange={(e) =>
              setShopFilters((f) => ({
                ...f,
                sortBy: e.target.value as typeof f.sortBy,
              }))
            }
            className="px-3.5 py-2 text-xs font-medium bg-[#FAF8F5] border border-[#D6C7B2] text-[#1C1B19] focus:border-[#1C1B19] focus:outline-none cursor-pointer"
          >
            <option value="best_selling">Sort: Best Selling</option>
            <option value="newest">Sort: Newest First</option>
            <option value="price_asc">Sort: Price Low to High</option>
            <option value="price_desc">Sort: Price High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Quick Strip */}
      <div className="flex items-center gap-2 overflow-x-auto py-4 border-b border-[#EFEAE2]">
        <button
          type="button"
          onClick={() => setShopFilters((f) => ({ ...f, category: 'All' }))}
          className={`px-3.5 py-1.5 text-xs whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
            shopFilters.category === 'All'
              ? 'bg-[#1C1B19] text-[#FAF8F5] border-[#1C1B19]'
              : 'border-[#E6E0D6] text-[#4B4742] hover:border-[#1C1B19]'
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setShopFilters((f) => ({ ...f, category: cat.name }))}
            className={`px-3.5 py-1.5 text-xs whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
              shopFilters.category === cat.name
                ? 'bg-[#1C1B19] text-[#FAF8F5] border-[#1C1B19]'
                : 'border-[#E6E0D6] text-[#4B4742] hover:border-[#1C1B19]'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Main Content Layout: Desktop Sidebar + Product Grid */}
      <div className="pt-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <aside className="hidden lg:block lg:col-span-3 pr-4 border-r border-[#EFEAE2]">
          <FilterControls />
        </aside>

        <div className="lg:col-span-9">
          {filteredProducts.length === 0 ? (
            <div className="py-20 text-center border border-[#E6E0D6] bg-[#F4EFE6]/45 p-8">
              <h2 className="font-serif text-2xl text-[#1C1B19] mb-2">
                No matching pieces found
              </h2>
              <p className="text-sm text-[#6E6A64] mb-6">
                Try clearing one of your active filters or explore our full silver collection.
              </p>
              <button
                type="button"
                onClick={resetShopFilters}
                className="px-6 py-2.5 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.12em] uppercase cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-10">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#1C1B19]/50"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-[#FAF8F5] h-full p-6 overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-[#E6E0D6]">
              <span className="font-serif text-xl text-[#1C1B19]">Refine Selection</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="p-1.5 text-[#1C1B19] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <FilterControls />
          </div>
        </div>
      )}
    </section>
  );
}
