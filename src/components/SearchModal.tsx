import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { formatINR } from '../utils/format.ts';

export function SearchModal() {
  const { isSearchOpen, setIsSearchOpen, products, navigate, goToShop } = useStore();
  const [query, setQuery] = useState('');

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 4);
    return products
      .filter((p) =>
        `${p.name} ${p.category} ${p.design} ${p.description}`.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [products, query]);

  if (!isSearchOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search Silvora Jewellery"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
    >
      <div
        className="fixed inset-0 bg-[#1C1B19]/50 backdrop-blur-[2px]"
        onClick={() => setIsSearchOpen(false)}
      />

      <div className="relative z-10 w-full max-w-2xl bg-[#FAF8F5] border border-[#E6E0D6] shadow-2xl p-6">
        <div className="flex items-center gap-3 pb-4 border-b border-[#E6E0D6]">
          <Search className="w-5 h-5 text-[#6E6A64]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                setIsSearchOpen(false);
                goToShop({ search: query });
              }
            }}
            placeholder="Search silver rings, hoops, necklaces, watches..."
            className="flex-1 bg-transparent text-base text-[#1C1B19] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            aria-label="Close search"
            className="p-1.5 text-[#6E6A64] hover:text-[#1C1B19] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="pt-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[11px] uppercase tracking-[0.14em] text-[#6E6A64]">
              {query.trim() ? 'Matching Pieces' : 'Suggested Pieces'}
            </span>
            {query.trim() && (
              <button
                type="button"
                onClick={() => {
                  setIsSearchOpen(false);
                  goToShop({ search: query });
                }}
                className="text-xs underline underline-offset-4 text-[#1C1B19] cursor-pointer"
              >
                View all results
              </button>
            )}
          </div>

          {matches.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#6E6A64]">
              No silver jewellery found matching “{query}”.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {matches.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setIsSearchOpen(false);
                    navigate(`/product/${p.slug}`);
                  }}
                  className="flex items-center gap-3 p-2 border border-[#EFEAE2] hover:border-[#1C1B19] transition-colors text-left cursor-pointer"
                >
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 object-cover bg-[#F1ECE3] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-serif text-base text-[#1C1B19] truncate">{p.name}</p>
                    <p className="text-xs text-[#6E6A64] tabular-nums">
                      {p.category} · {formatINR(p.price)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
