import { useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';

export function Header() {
  const {
    currentPath,
    navigate,
    goToShop,
    cartCount,
    wishlist,
    setIsCartOpen,
    setIsSearchOpen,
    customerUser,
  } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'Home', action: () => navigate('/') },
    { label: 'Shop All', action: () => goToShop({ category: 'All' }) },
    { label: 'Rings', action: () => goToShop({ category: 'Silver Rings' }) },
    { label: 'Earrings', action: () => goToShop({ category: 'Silver Earrings' }) },
    { label: 'Necklaces', action: () => goToShop({ category: 'Silver Necklaces' }) },
    { label: 'Bracelets', action: () => goToShop({ category: 'Silver Bracelets' }) },
    { label: 'Anklets', action: () => goToShop({ category: 'Silver Anklets' }) },
    { label: 'Watches', action: () => goToShop({ category: 'Silver Watches' }) },
    { label: 'New Arrivals', action: () => goToShop({ category: 'New Arrivals' }) },
    { label: 'About Us', action: () => navigate('/about') },
    { label: 'Contact Us', action: () => navigate('/contact') },
  ];

  const handleMobileNav = (fn: () => void) => {
    setMobileOpen(false);
    fn();
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF8F5]/95 backdrop-blur-md border-b border-[#E6E0D6]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-4">
        {/* Left: Brand Wordmark + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="xl:hidden p-2 -ml-2 text-[#1C1B19] hover:text-[#6E6A64] transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="font-serif text-2xl sm:text-[28px] font-medium tracking-[0.06em] text-[#1C1B19] whitespace-nowrap shrink-0"
          >
            Silvora
          </a>
        </div>

        {/* Center: Clean single-line navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden xl:flex items-center gap-5 text-[13px] font-medium tracking-[0.02em] text-[#4B4742]"
        >
          {navItems.map((item) => {
            const isHomeActive = item.label === 'Home' && currentPath === '/';
            const isAboutActive = item.label === 'About Us' && currentPath === '/about';
            const isContactActive = item.label === 'Contact Us' && currentPath === '/contact';
            const isActive = isHomeActive || isAboutActive || isContactActive;
            return (
              <button
                key={item.label}
                type="button"
                onClick={item.action}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer hover:text-[#1C1B19] ${
                  isActive
                    ? 'text-[#1C1B19] after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-px after:bg-[#1C1B19]'
                    : ''
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Search, Account, Wishlist, Shopping Bag */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search jewellery"
            className="p-2.5 text-[#1C1B19] hover:text-[#6E6A64] transition-colors cursor-pointer"
          >
            <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={() => navigate('/account')}
            aria-label={customerUser ? 'Customer Account' : 'Sign in to Account'}
            className="p-2.5 text-[#1C1B19] hover:text-[#6E6A64] transition-colors cursor-pointer relative"
          >
            <User className="w-[18px] h-[18px]" strokeWidth={1.6} />
          </button>

          <button
            type="button"
            onClick={() => navigate('/wishlist')}
            aria-label="Wishlist"
            className="p-2.5 text-[#1C1B19] hover:text-[#6E6A64] transition-colors cursor-pointer relative"
          >
            <Heart className="w-[18px] h-[18px]" strokeWidth={1.6} />
            {wishlist.length > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#1C1B19] text-[#FAF8F5] text-[10px] font-medium flex items-center justify-center tabular-nums">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            aria-label="Shopping bag"
            className="p-2.5 text-[#1C1B19] hover:text-[#6E6A64] transition-colors cursor-pointer relative"
          >
            <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
            {cartCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[15px] h-[15px] px-1 rounded-full bg-[#1C1B19] text-[#FAF8F5] text-[10px] font-medium flex items-center justify-center tabular-nums">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Slide-out Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-[#1C1B19]/45 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-80 max-w-[85vw] bg-[#FAF8F5] h-full shadow-2xl flex flex-col border-r border-[#E6E0D6]">
            <div className="px-6 h-16 flex items-center justify-between border-b border-[#E6E0D6]">
              <span className="font-serif text-2xl tracking-[0.06em] text-[#1C1B19]">Silvora</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="p-2 text-[#1C1B19] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleMobileNav(item.action)}
                  className="w-full text-left py-3 text-[15px] font-medium text-[#1C1B19] border-b border-[#EFEAE2] hover:text-[#6E6A64] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => handleMobileNav(() => navigate('/admin'))}
                className="w-full text-left py-3 text-[14px] text-[#6E6A64] hover:text-[#1C1B19] transition-colors cursor-pointer pt-4"
              >
                Store Admin
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
