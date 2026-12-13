import { useEffect, useState } from 'react';
import {
  IMG_BRACELET,
  IMG_EARRINGS,
  IMG_HERO,
  IMG_LIFESTYLE,
  IMG_NECKLACE,
  IMG_RING,
} from '../data/seedData.ts';
import { useStore } from '../context/StoreContext.tsx';

const CINEMATIC_FRAMES = [
  { src: IMG_HERO, alt: 'Handcrafted sterling silver rings, necklace, and cuffs on charcoal slate' },
  { src: IMG_RING, alt: 'Close-up of solitaire sterling silver band ring on warm travertine' },
  { src: IMG_NECKLACE, alt: 'Minimalist sterling silver droplet pendant necklace under studio light' },
  { src: IMG_EARRINGS, alt: 'Sculpted sterling silver crescent hoop earrings reflecting warm light' },
  { src: IMG_BRACELET, alt: 'Sterling silver tennis bracelet and cuff on limestone pedestal' },
  { src: IMG_LIFESTYLE, alt: 'Silver stackable rings and organic cuff worn in soft morning light' },
];

export function CinematicHero() {
  const { settings, goToShop } = useStore();
  const [frameIndex, setFrameIndex] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);

  const hasCustomVideo = Boolean(settings.heroVideoUrl && !videoFailed);

  useEffect(() => {
    if (hasCustomVideo) return;
    const timer = window.setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % CINEMATIC_FRAMES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [hasCustomVideo]);

  const scrollToExplore = () => {
    const el = document.getElementById('featured-collections');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      goToShop({ category: 'Premium Collection' });
    }
  };

  return (
    <section
      aria-label="Silvora Cinematic Jewellery Introduction"
      className="relative w-full min-h-[82vh] lg:min-h-[88vh] flex items-end md:items-center overflow-hidden bg-[#191816]"
    >
      {/* Background Video or Seamless Slow-Motion Macro Silver Reel */}
      {hasCustomVideo ? (
        <video
          className="absolute inset-0 w-full h-full object-cover"
          src={settings.heroVideoUrl}
          poster={settings.heroPosterImage || IMG_HERO}
          autoPlay
          muted
          loop
          playsInline
          onError={() => setVideoFailed(true)}
        />
      ) : (
        <div className="absolute inset-0 w-full h-full overflow-hidden">
          {CINEMATIC_FRAMES.map((frame, idx) => {
            const isActive = idx === frameIndex;
            return (
              <img
                key={frame.src}
                src={frame.src}
                alt={frame.alt}
                referrerPolicy="no-referrer"
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-[1800ms] ease-out animate-ken-burns ${
                  isActive ? 'opacity-100' : 'opacity-0'
                }`}
              />
            );
          })}
          {/* Subtle travelling silver specular highlight */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1/2 bg-gradient-to-r from-transparent via-white/15 to-transparent blur-2xl animate-silver-shimmer"
          />
        </div>
      )}

      {/* Measured Dark Scrim for WCAG AA Contrast across all frames */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#12110F]/85 via-[#12110F]/45 to-[#12110F]/25"
      />

      {/* Overlaid Editorial Copy */}
      <div className="relative z-10 max-w-[1440px] w-full mx-auto px-6 sm:px-10 lg:px-16 pb-16 pt-28 md:py-24">
        <div className="max-w-2xl">
          <p className="text-[12px] tracking-[0.22em] uppercase text-[#E8DFD1] mb-4">
            Silvora Fine Silver
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[64px] font-medium leading-[1.06] tracking-[-0.01em] text-[#FAF8F5] mb-5">
            {settings.heroHeadline || 'Elegance That Lasts Forever'}
          </h1>
          <p className="text-base sm:text-lg text-[#E6E0D6] leading-relaxed mb-9 max-w-xl">
            {settings.heroSubheading || 'Discover the Beauty of Timeless Silver.'}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => goToShop({ category: 'All' })}
              className="px-7 py-3.5 bg-[#FAF8F5] text-[#1C1B19] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#E8DFD1] transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              SHOP COLLECTION
            </button>
            <button
              type="button"
              onClick={scrollToExplore}
              className="px-7 py-3.5 border border-[#FAF8F5]/75 text-[#FAF8F5] text-xs font-semibold tracking-[0.14em] uppercase hover:bg-[#FAF8F5]/12 transition-colors duration-200 cursor-pointer whitespace-nowrap shrink-0"
            >
              EXPLORE MORE
            </button>
          </div>
        </div>
      </div>

      {/* Subtle frame indicator bar */}
      {!hasCustomVideo && (
        <div className="absolute bottom-6 right-6 sm:right-10 lg:right-16 z-10 hidden sm:flex items-center gap-2">
          {CINEMATIC_FRAMES.map((frame, idx) => (
            <button
              key={frame.src}
              type="button"
              aria-label={`View jewellery scene ${idx + 1}`}
              onClick={() => setFrameIndex(idx)}
              className={`h-0.5 transition-all duration-300 cursor-pointer ${
                idx === frameIndex ? 'w-8 bg-[#FAF8F5]' : 'w-4 bg-[#FAF8F5]/35 hover:bg-[#FAF8F5]/65'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
