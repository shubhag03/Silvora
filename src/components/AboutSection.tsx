import { IMG_LIFESTYLE } from '../data/seedData.ts';
import { useStore } from '../context/StoreContext.tsx';

export function AboutSection({ standalone = false }: { standalone?: boolean }) {
  const { goToShop } = useStore();

  return (
    <section
      className={`max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 ${
        standalone ? 'py-14 sm:py-20' : 'py-16 sm:py-24'
      }`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-stretch">
        <div className="lg:col-span-6 overflow-hidden border border-[#E6E0D6] bg-[#F1ECE3]">
          <img
            src={IMG_LIFESTYLE}
            alt="Silvora silver rings and sculpted cuff worn in soft morning light"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover aspect-[4/3] lg:aspect-auto"
          />
        </div>

        <div className="lg:col-span-6 flex flex-col justify-center py-4 lg:py-8">
          <p className="text-[11px] uppercase tracking-[0.18em] text-[#6E6A64] mb-3">
            The House of Silvora
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-[44px] leading-[1.12] font-medium text-[#1C1B19] mb-6">
            Crafted for Quiet Confidence and Enduring Grace
          </h2>
          <p className="text-base text-[#4B4742] leading-relaxed mb-5">
            At Silvora, we believe jewellery is more than an accessory. It is an expression of
            personality, elegance and individuality. Our silver jewellery collection brings together
            timeless designs and contemporary aesthetics, making every piece special.
          </p>
          <p className="text-base text-[#4B4742] leading-relaxed mb-8">
            From our boutique in Chowk, Lucknow, every silhouette is thoughtfully selected for
            balanced proportions, gentle everyday wearability, and understated brilliance—honouring
            classic craftsmanship while embracing modern simplicity.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-y border-[#E6E0D6] mb-8">
            <div>
              <span className="block font-serif text-2xl text-[#1C1B19] mb-1">Timeless</span>
              <span className="text-xs text-[#6E6A64]">Clean sculptural lines made to endure trends</span>
            </div>
            <div>
              <span className="block font-serif text-2xl text-[#1C1B19] mb-1">Thoughtful</span>
              <span className="text-xs text-[#6E6A64]">Comfort-weighted silhouettes for daily wear</span>
            </div>
            <div>
              <span className="block font-serif text-2xl text-[#1C1B19] mb-1">Personal</span>
              <span className="text-xs text-[#6E6A64]">Dedicated guidance from our Lucknow store</span>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={() => goToShop({ category: 'All' })}
              className="px-7 py-3.5 bg-[#1C1B19] text-[#FAF8F5] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#34312D] transition-colors cursor-pointer"
            >
              Explore the Collection
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
