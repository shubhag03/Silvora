import { Headphones, Lock, RefreshCw, ShoppingBag, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';

export function TrustSection() {
  const { navigate } = useStore();

  const pillars = [
    {
      icon: Lock,
      title: 'Secure Shopping',
      desc: 'Encrypted checkout with server-verified order totals and payment gateway readiness.',
      link: '/policies/privacy',
      linkLabel: 'Privacy Policy',
    },
    {
      icon: ShoppingBag,
      title: 'Easy Ordering',
      desc: 'Clear pricing in ₹, instant cart updates, and streamlined address entry.',
      link: '/shop',
      linkLabel: 'Browse Store',
    },
    {
      icon: Truck,
      title: 'Shipping Information',
      desc: 'Carefully boxed and dispatched across India from our Lucknow flagship.',
      link: '/policies/shipping',
      linkLabel: 'Shipping Guide',
    },
    {
      icon: RefreshCw,
      title: 'Return & Exchange',
      desc: 'Transparent 7-day return and exchange guidelines for unworn pieces.',
      link: '/policies/returns',
      linkLabel: 'Return Policy',
    },
    {
      icon: Headphones,
      title: 'Customer Support',
      desc: 'Direct phone, email, and WhatsApp assistance from our Chowk store team.',
      link: '/policies/faq',
      linkLabel: 'Read FAQ',
    },
  ];

  return (
    <section className="bg-[#FAF8F5] border-t border-[#E6E0D6] py-16 sm:py-20">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6A64] mb-2">
            Our Commitment
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19]">
            A Thoughtful Shopping Experience
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="border border-[#E6E0D6] bg-[#F4EFE6]/45 p-6 flex flex-col justify-between"
              >
                <div>
                  <Icon className="w-5 h-5 text-[#1C1B19] mb-4" strokeWidth={1.5} />
                  <h3 className="font-serif text-xl font-medium text-[#1C1B19] mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#6E6A64] leading-relaxed mb-4">{item.desc}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(item.link)}
                  className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#1C1B19] underline underline-offset-4 hover:text-[#6E6A64] text-left cursor-pointer"
                >
                  {item.linkLabel}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
