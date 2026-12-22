import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import { HERO_IMAGE } from '../data/products';
import { SafeImage } from './SafeImage';

gsap.registerPlugin(ScrollTrigger);

export function HeroSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bgRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current || !bgRef.current || !contentRef.current) return;

    const ctx = gsap.context(() => {
      // Gentle cinematic entrance settle
      gsap.from('.hero-stagger', {
        y: 26,
        opacity: 0,
        duration: 0.95,
        stagger: 0.14,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });

      // Scroll-linked parallax camera drift on village background
      gsap.to(bgRef.current, {
        yPercent: 16,
        scale: 1.08,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });

      // Soft vertical lift on hero text while scrolling away
      gsap.to(contentRef.current, {
        yPercent: -18,
        opacity: 0.35,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative w-full min-h-[100svh] flex items-center overflow-hidden bg-[#111F16]"
    >
      {/* Parallax Village Sunrise Backdrop */}
      <div
        ref={bgRef}
        className="absolute inset-0 -top-6 -bottom-10 will-change-transform"
      >
        <SafeImage
          src={HERO_IMAGE}
          alt="Authentic Punjabi village bathed in golden sunrise mist with mustard fields and mud-brick courtyards"
          fallbackLabel="KhalisAndaz · Punjab at Dawn"
          eager
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* Subtle atmospheric sunrise mist layer (CSS transform/opacity only) */}
      <div
        aria-hidden="true"
        className="hero-mist pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_72%_28%,rgba(232,186,110,0.35)_0%,rgba(200,138,43,0.08)_38%,transparent_70%)]"
      />

      {/* Measured cinematic contrast scrim for >=4.5:1 text legibility */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#111F16]/88 via-[#111F16]/52 to-[#111F16]/25"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111F16]/80 via-transparent to-[#111F16]/35"
      />

      {/* Hero Foreground Content */}
      <div
        ref={contentRef}
        className="relative z-10 max-w-7xl mx-auto w-full px-6 md:px-10 pt-28 pb-20 will-change-transform"
      >
        <div className="max-w-2xl">
          <p className="hero-stagger text-xs md:text-sm font-medium tracking-[0.2em] uppercase text-[#E8BA6E] mb-5">
            Pure Desi Food · Punjab, Pakistan
          </p>

          <h1
            className="hero-stagger font-serif font-semibold text-[#FAF7F0] leading-[1.06] tracking-[-0.01em]"
            style={{ fontSize: 'clamp(2.75rem, 6vw, 5.25rem)' }}
          >
            From Our Roots To Your Home.
          </h1>

          <p className="hero-stagger mt-6 text-lg md:text-xl font-normal text-[#F5EFE4]/88 leading-relaxed max-w-xl">
            Pure Desi Goodness. Honest Traditions.
          </p>

          <div className="hero-stagger mt-10 flex flex-wrap items-center gap-5">
            <a
              href="#collection"
              className="inline-flex items-center justify-center px-8 py-4 text-sm font-semibold tracking-wide text-[#111F16] bg-[#DBA044] hover:bg-[#E8BA6E] rounded-sm transition-colors min-h-[48px] whitespace-nowrap"
            >
              Shop Now
            </a>
            <a
              href="#story"
              className="inline-flex items-center justify-center px-4 py-3 text-sm font-medium text-[#FAF7F0] border-b border-[#FAF7F0]/45 hover:border-[#DBA044] hover:text-[#DBA044] transition-colors whitespace-nowrap"
            >
              Read Our Story
            </a>
          </div>
        </div>
      </div>

      {/* Quiet scroll cue */}
      <a
        href="#ghee"
        aria-label="Scroll to Featured Desi Ghee"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 inline-flex flex-col items-center gap-2 text-xs text-[#F5EFE4]/70 hover:text-[#DBA044] transition-colors"
      >
        <span className="tracking-widest uppercase text-[11px]">Scroll</span>
        <ArrowDown className="w-4 h-4" />
      </a>
    </section>
  );
}
