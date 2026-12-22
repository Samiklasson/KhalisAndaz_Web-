import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STORY_IMAGE } from '../data/products';
import { SafeImage } from './SafeImage';

gsap.registerPlugin(ScrollTrigger);

const HERITAGE_PILLARS = [
  {
    value: '100%',
    label: 'Pure with no chemicals',
  },
  {
    value: '18+',
    label: 'Village families in Punjab',
  },
  {
    value: 'Fresh',
    label: 'Made in small batches',
  },
  {
    value: 'Fast',
    label: 'Delivery across Pakistan',
  },
];

export function OurStorySection() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.story-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.12,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 76%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="story"
      ref={sectionRef}
      className="bg-[#FAF7F0] py-20 md:py-28 border-b border-[#DDD0B8]"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          {/* Documentary Photo */}
          <div className="lg:col-span-6 story-reveal">
            <div className="relative w-full h-full min-h-[340px] lg:min-h-[480px] overflow-hidden rounded-sm bg-[#25402E]">
              <SafeImage
                src={STORY_IMAGE}
                alt="Traditional Pakistani village woman churning cultured cream inside a terracotta matka using a carved wooden madhani at sunrise"
                fallbackLabel="Heritage Village Food-Making"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Editorial Copy */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="story-reveal text-xs font-medium tracking-[0.18em] uppercase text-[#875C3B]">
              Our Story
            </p>

            <h2
              className="story-reveal font-serif font-semibold text-[#1B3022] mt-4 leading-[1.1]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
            >
              Real Village Taste, Straight to Your Home
            </h2>

            <p className="story-reveal mt-6 text-base text-[#3A2314]/85 leading-relaxed">
              We started KhalisAndaz to bring honest, pure desi food to your kitchen — the
              same way our families made it in the village. No added oil, no bleach, and no
              shortcuts.
            </p>

            <p className="story-reveal mt-4 text-base text-[#3A2314]/85 leading-relaxed">
              We work directly with family farms in Okara, Lahore, Depalpur, and Basirpur.
              Every jar is packed fresh and delivered across Pakistan.
            </p>
          </div>
        </div>

        {/* Full-width 4-column heritage strip below split */}
        <div className="story-reveal mt-16 pt-10 border-t border-[#DDD0B8] grid grid-cols-2 lg:grid-cols-4 gap-8">
          {HERITAGE_PILLARS.map((pillar) => (
            <div key={pillar.label}>
              <div className="font-serif text-3xl md:text-4xl font-semibold text-[#1B3022]">
                {pillar.value}
              </div>
              <p className="mt-1.5 text-sm text-[#5C3A21] leading-snug">
                {pillar.label}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
