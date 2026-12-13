import { useState } from 'react';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext.tsx';

export function ContactSection({ standalone = false }: { standalone?: boolean }) {
  const { showToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        showToast(data.error || 'Could not send message.', 'error');
        return;
      }
      setSubmitted(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
      showToast('Your message has been received by our Lucknow team.');
    } catch {
      showToast('Network error sending message.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      className={`border-t border-[#E6E0D6] bg-[#F4EFE6]/55 ${
        standalone ? 'py-14 sm:py-20' : 'py-16 sm:py-24'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left: Store Details */}
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6A64] mb-2">
                Contact & Boutique
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#1C1B19] mb-3">
                We Are Here to Assist You
              </h2>
              <p className="text-sm text-[#4B4742] leading-relaxed">
                Reach out for sizing advice, order inquiries, or bespoke gifting assistance from our
                Lucknow boutique.
              </p>
            </div>

            <div className="space-y-5 text-sm text-[#1C1B19]">
              <div className="flex items-start gap-3.5">
                <Phone className="w-4 h-4 text-[#6E6A64] mt-1 shrink-0" />
                <div>
                  <span className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-0.5">
                    Phone
                  </span>
                  <div className="flex flex-wrap gap-x-3 gap-y-1 tabular-nums">
                    <a href="tel:+918887554659" className="hover:underline">
                      +91 8887554659
                    </a>
                    <span aria-hidden="true">·</span>
                    <a href="tel:+919415331504" className="hover:underline">
                      +91 9415331504
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <Mail className="w-4 h-4 text-[#6E6A64] mt-1 shrink-0" />
                <div>
                  <span className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-0.5">
                    Email
                  </span>
                  <a href="mailto:silvora87@gmail.com" className="hover:underline">
                    silvora87@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <MapPin className="w-4 h-4 text-[#6E6A64] mt-1 shrink-0" />
                <div>
                  <span className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-0.5">
                    Store Address
                  </span>
                  <p className="text-[#4B4742] leading-relaxed">
                    307/11 chowk kotwali near central bank opp. Karbalia market Chowk Lucknow
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <a
                href="https://wa.me/918887554659?text=Hello%20Silvora%2C%20I%20would%20like%20assistance%20with%20silver%20jewellery."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.12em] uppercase hover:bg-[#34312D] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Chat on WhatsApp (8887554659)
              </a>
            </div>
          </div>

          {/* Right: Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="bg-[#FAF8F5] border border-[#E6E0D6] p-6 sm:p-10 space-y-5"
            >
              <h3 className="font-serif text-2xl text-[#1C1B19]">Send Us a Message</h3>

              {submitted && (
                <div className="p-4 bg-[#F4EFE6] border border-[#D6C7B2] text-sm text-[#1C1B19]">
                  Thank you for contacting Silvora. Our store team will respond shortly.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1.5">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1.5">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Sizing, Order, or Product Inquiry"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-[0.1em] text-[#6E6A64] mb-1.5">
                  Message
                </label>
                <textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How may we assist you?"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F5] border border-[#D6C7B2] focus:border-[#1C1B19] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-8 py-3.5 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#34312D] transition-colors cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Sending...' : 'Send Inquiry'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
