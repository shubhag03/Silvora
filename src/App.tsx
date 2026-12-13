import { StoreProvider, useStore } from './context/StoreContext.tsx';
import { Header } from './components/Header.tsx';
import { CinematicHero } from './components/CinematicHero.tsx';
import { FeaturedCatalogueSection, PremiumShowcaseSection } from './components/ShowcaseSections.tsx';
import { AboutSection } from './components/AboutSection.tsx';
import { TrustSection } from './components/TrustSection.tsx';
import { ContactSection } from './components/ContactSection.tsx';
import { Footer } from './components/Footer.tsx';
import { ShopPage } from './components/ShopPage.tsx';
import { ProductDetailsPage } from './components/ProductDetailsPage.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { QuickViewModal } from './components/QuickViewModal.tsx';
import { SearchModal } from './components/SearchModal.tsx';
import { CheckoutPage } from './components/CheckoutPage.tsx';
import { AccountPage } from './components/AccountPage.tsx';
import { WishlistPage } from './components/WishlistPage.tsx';
import { SupportPage } from './components/SupportPages.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { WhatsAppFloat } from './components/WhatsAppFloat.tsx';

function ToastShelf() {
  const { toasts } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-full max-w-sm px-4 pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`px-4 py-3 text-xs font-medium tracking-wide shadow-lg border ${
            t.tone === 'error'
              ? 'bg-[#7F1D1D] text-[#FAF8F5] border-[#991B1B]'
              : 'bg-[#1C1B19] text-[#FAF8F5] border-[#3E3A34]'
          }`}
        >
          {t.text}
        </div>
      ))}
    </div>
  );
}

function StorefrontRouter() {
  const { currentPath } = useStore();

  const renderMain = () => {
    if (currentPath === '/' || currentPath === '') {
      return (
        <>
          <CinematicHero />
          <FeaturedCatalogueSection />
          <PremiumShowcaseSection />
          <AboutSection />
          <TrustSection />
          <ContactSection />
        </>
      );
    }

    if (currentPath === '/shop') {
      return <ShopPage />;
    }

    if (currentPath.startsWith('/product/')) {
      const slug = currentPath.replace('/product/', '').split('/')[0];
      return <ProductDetailsPage slug={slug} />;
    }

    if (currentPath === '/checkout') {
      return <CheckoutPage />;
    }

    if (currentPath === '/account') {
      return <AccountPage />;
    }

    if (currentPath === '/wishlist') {
      return <WishlistPage />;
    }

    if (currentPath === '/about') {
      return (
        <>
          <AboutSection standalone />
          <TrustSection />
        </>
      );
    }

    if (currentPath === '/contact') {
      return <ContactSection standalone />;
    }

    if (currentPath.startsWith('/policies/')) {
      const key = currentPath.replace('/policies/', '').split('/')[0] || 'shipping';
      return <SupportPage policyKey={key} />;
    }

    if (currentPath === '/admin') {
      return <AdminDashboard />;
    }

    return (
      <>
        <CinematicHero />
        <FeaturedCatalogueSection />
        <PremiumShowcaseSection />
        <AboutSection />
        <TrustSection />
        <ContactSection />
      </>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-[#1C1B19]">
      <Header />
      <main className="flex-1">{renderMain()}</main>
      <Footer />
      <CartDrawer />
      <QuickViewModal />
      <SearchModal />
      <WhatsAppFloat />
      <ToastShelf />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <StorefrontRouter />
    </StoreProvider>
  );
}
