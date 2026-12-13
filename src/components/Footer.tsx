import { useState } from 'react';
import { Facebook, Instagram } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';

export function Footer() {
  const { navigate, goToShop, showToast } = useStore();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      if (res.ok) {
        setEmail('');
        showToast('Subscribed to Silvora private previews.');
      } else {
        const data = (await res.json()) as { error?: string };
        showToast(data.error || 'Please enter a valid email.', 'error');
      }
    } catch {
      showToast('Unable to subscribe right now.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#1C1B19] text-[#E6E0D6] border-t border-[#2E2B27]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-[#2E2B27]">
          {/* Brand Column + Newsletter */}
          <div className="lg:col-span-4 space-y-5">
            <span className="font-serif text-3xl tracking-[0.06em] text-[#FAF8F5] block">
              Silvora
            </span>
            <p className="text-sm text-[#B8B1A7] leading-relaxed max-w-sm">
              Timeless silver jewellery uniting classic craftsmanship with understated modern
              silhouettes for everyday poise and enduring occasions.
            </p>

            <form onSubmit={handleSubscribe} className="pt-2 max-w-sm space-y-2.5">
              <label className="block text-[11px] uppercase tracking-[0.16em] text-[#D6C7B2]">
                Private Previews & New Arrivals
              </label>
              <div className="flex">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="flex-1 px-3.5 py-2.5 text-sm bg-[#272522] border border-[#3E3A34] text-[#FAF8F5] placeholder:text-[#8C867E] focus:border-[#D6C7B2] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-[#FAF8F5] text-[#1C1B19] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[#E8DFD1] transition-colors cursor-pointer"
                >
                  Join
                </button>
              </div>
            </form>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D6C7B2]">
              Quick Links
            </h3>
            <ul className="space-y-2 text-sm text-[#B8B1A7]">
              <li>
                <button type="button" onClick={() => navigate('/')} className="hover:text-[#FAF8F5] cursor-pointer">
                  Home
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goToShop({ category: 'All' })} className="hover:text-[#FAF8F5] cursor-pointer">
                  Shop All
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goToShop({ category: 'New Arrivals' })} className="hover:text-[#FAF8F5] cursor-pointer">
                  New Arrivals
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/about')} className="hover:text-[#FAF8F5] cursor-pointer">
                  About Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/contact')} className="hover:text-[#FAF8F5] cursor-pointer">
                  Contact Us
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/admin')} className="hover:text-[#FAF8F5] cursor-pointer">
                  Admin Dashboard
                </button>
              </li>
            </ul>
          </div>

          {/* Shopping Categories */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D6C7B2]">
              Categories
            </h3>
            <ul className="space-y-2 text-sm text-[#B8B1A7]">
              {[
                'Silver Rings',
                'Silver Earrings',
                'Silver Necklaces',
                'Silver Bracelets',
                'Silver Anklets',
                'Silver Watches',
              ].map((cat) => (
                <li key={cat}>
                  <button
                    type="button"
                    onClick={() => goToShop({ category: cat })}
                    className="hover:text-[#FAF8F5] cursor-pointer text-left"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Support */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D6C7B2]">
              Customer Care
            </h3>
            <ul className="space-y-2 text-sm text-[#B8B1A7]">
              <li>
                <button type="button" onClick={() => navigate('/account')} className="hover:text-[#FAF8F5] cursor-pointer">
                  Track Order
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/policies/shipping')} className="hover:text-[#FAF8F5] cursor-pointer">
                  Shipping Info
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/policies/returns')} className="hover:text-[#FAF8F5] cursor-pointer">
                  Return & Exchange
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/policies/faq')} className="hover:text-[#FAF8F5] cursor-pointer">
                  FAQ
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/policies/privacy')} className="hover:text-[#FAF8F5] cursor-pointer">
                  Privacy Policy
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/policies/terms')} className="hover:text-[#FAF8F5] cursor-pointer">
                  Terms & Conditions
                </button>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#D6C7B2]">
              Boutique
            </h3>
            <div className="space-y-2 text-xs text-[#B8B1A7] leading-relaxed">
              <p>307/11 chowk kotwali near central bank opp. Karbalia market Chowk Lucknow</p>
              <p className="tabular-nums">
                <a href="tel:+918887554659" className="hover:text-[#FAF8F5]">
                  +91 8887554659
                </a>
                <br />
                <a href="tel:+919415331504" className="hover:text-[#FAF8F5]">
                  +91 9415331504
                </a>
              </p>
              <p>
                <a href="mailto:silvora87@gmail.com" className="hover:text-[#FAF8F5]">
                  silvora87@gmail.com
                </a>
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Silvora on Instagram"
                className="p-2 border border-[#3E3A34] text-[#D6C7B2] hover:text-[#FAF8F5] hover:border-[#D6C7B2] transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Silvora on Facebook"
                className="p-2 border border-[#3E3A34] text-[#D6C7B2] hover:text-[#FAF8F5] hover:border-[#D6C7B2] transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8C867E]">
          <p>© {new Date().getFullYear()} Silvora. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <button type="button" onClick={() => navigate('/policies/privacy')} className="hover:text-[#FAF8F5] cursor-pointer">
              Privacy Policy
            </button>
            <button type="button" onClick={() => navigate('/policies/terms')} className="hover:text-[#FAF8F5] cursor-pointer">
              Terms & Conditions
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
