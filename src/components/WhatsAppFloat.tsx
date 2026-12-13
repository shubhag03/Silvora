import { MessageCircle } from 'lucide-react';

export function WhatsAppFloat() {
  return (
    <a
      href="https://wa.me/918887554659?text=Hello%20Silvora%2C%20I%20would%20like%20assistance%20with%20silver%20jewellery."
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Silvora on WhatsApp"
      className="fixed bottom-20 lg:bottom-6 right-5 z-40 w-12 h-12 rounded-full bg-[#1C1B19] text-[#FAF8F5] border border-[#D6C7B2]/40 shadow-lg flex items-center justify-center hover:bg-[#2F2D29] transition-transform duration-200 hover:scale-105"
    >
      <MessageCircle className="w-5 h-5" strokeWidth={1.7} />
    </a>
  );
}
