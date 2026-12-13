import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';
import { formatINR } from '../utils/format.ts';

const FAQS = [
  {
    q: 'How are orders shipped across India?',
    a: 'All confirmed orders are packed in protective Silvora boxes and dispatched from our Chowk, Lucknow store via reliable courier partners within 1–2 business days.',
  },
  {
    q: 'Which payment methods are accepted?',
    a: 'We support Cash on Delivery (when enabled at checkout) as well as UPI, Credit/Debit Cards, and Net Banking through Razorpay once payment gateway credentials are active.',
  },
  {
    q: 'What is your return and exchange policy?',
    a: 'Unused jewellery in original packaging with intact tags may be requested for return or size exchange within 7 days of delivery by contacting our support team.',
  },
  {
    q: 'How should I care for my silver jewellery?',
    a: 'Store each piece separately in a dry pouch away from moisture, perfumes, and harsh soaps. Gently wipe with a soft dry cloth after wear to preserve its natural shine.',
  },
  {
    q: 'How can I verify my order status?',
    a: 'Use your Order ID and email or mobile number on our Account & Order Tracking page, or reach out directly on WhatsApp at 8887554659.',
  },
];

export function SupportPage({ policyKey }: { policyKey: string }) {
  const { settings, navigate } = useStore();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const tabs = [
    { key: 'shipping', label: 'Shipping Information' },
    { key: 'returns', label: 'Return & Exchange' },
    { key: 'privacy', label: 'Privacy Policy' },
    { key: 'terms', label: 'Terms & Conditions' },
    { key: 'faq', label: 'FAQ' },
  ];

  return (
    <section className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16">
      <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6A64] mb-2">
        Customer Care & Policies
      </p>
      <h1 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19] mb-8">
        Store Policies & Assistance
      </h1>

      <div className="flex flex-wrap gap-2 pb-6 border-b border-[#E6E0D6] mb-10">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => navigate(`/policies/${tab.key}`)}
            className={`px-4 py-2 text-xs font-medium border transition-colors cursor-pointer ${
              policyKey === tab.key
                ? 'bg-[#1C1B19] text-[#FAF8F5] border-[#1C1B19]'
                : 'border-[#D6C7B2] text-[#4B4742] hover:border-[#1C1B19]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {policyKey === 'shipping' && (
        <div className="space-y-5 text-sm text-[#4B4742] leading-relaxed max-w-3xl">
          <h2 className="font-serif text-2xl text-[#1C1B19]">Shipping Information</h2>
          <p>
            Orders placed with Silvora are prepared and dispatched from our flagship address at
            307/11 chowk kotwali near central bank opp. Karbalia market Chowk Lucknow.
          </p>
          <p>
            Standard domestic shipping is complimentary on orders of{' '}
            {formatINR(settings.freeShippingThreshold)} and above. Orders below that amount carry a
            flat shipping fee of {formatINR(settings.standardShippingFee)}.
          </p>
          <p>
            Dispatch typically takes 1–2 business days, with delivery within 3–7 business days
            depending on your PIN code.
          </p>
        </div>
      )}

      {policyKey === 'returns' && (
        <div className="space-y-5 text-sm text-[#4B4742] leading-relaxed max-w-3xl">
          <h2 className="font-serif text-2xl text-[#1C1B19]">Return and Exchange Policy</h2>
          <p>
            If your piece does not fit as expected or arrives damaged in transit, you may request a
            return or size exchange within 7 days of delivery.
          </p>
          <p>
            Returned jewellery must be unworn, unaltered, and accompanied by its original Silvora
            presentation box and invoice. Please email silvora87@gmail.com or WhatsApp +91
            8887554659 with your Order Number to initiate a pickup or exchange.
          </p>
        </div>
      )}

      {policyKey === 'privacy' && (
        <div className="space-y-5 text-sm text-[#4B4742] leading-relaxed max-w-3xl">
          <h2 className="font-serif text-2xl text-[#1C1B19]">Privacy Policy</h2>
          <p>
            Silvora collects only the information necessary to process your orders, deliver
            jewellery to your address, and assist with customer support inquiries—such as your name,
            phone number, email address, and shipping address.
          </p>
          <p>
            We never sell or rent customer personal information to third parties. Online payment
            details are handled directly through encrypted payment gateway partners when configured.
          </p>
        </div>
      )}

      {policyKey === 'terms' && (
        <div className="space-y-5 text-sm text-[#4B4742] leading-relaxed max-w-3xl">
          <h2 className="font-serif text-2xl text-[#1C1B19]">Terms & Conditions</h2>
          <p>
            All product prices are listed in Indian Rupees (₹) inclusive of applicable taxes. Stock
            availability and promotional offers are subject to confirmation at the time an order is
            placed.
          </p>
          <p>
            By placing an order with Silvora, you agree to provide accurate delivery and contact
            details so our courier partners can complete delivery reliably.
          </p>
        </div>
      )}

      {policyKey === 'faq' && (
        <div className="space-y-3 max-w-3xl">
          <h2 className="font-serif text-2xl text-[#1C1B19] mb-4">Frequently Asked Questions</h2>
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="border border-[#E6E0D6] bg-[#FAF8F5]">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-serif text-xl text-[#1C1B19]">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#6E6A64] transition-transform shrink-0 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-sm text-[#4B4742] leading-relaxed border-t border-[#EFEAE2] pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
