import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { formatPkr } from '../data/products';
import { Product, ProductVariant } from '../types/store';
import { SafeImage } from './SafeImage';

gsap.registerPlugin(ScrollTrigger);

interface FeaturedGheeSectionProps {
  product: Product;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
  onViewDetails: (product: Product) => void;
}

export function FeaturedGheeSection({
  product,
  onAddToCart,
  onViewDetails,
}: FeaturedGheeSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const imgWrapRef = useRef<HTMLDivElement | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    product.variants[1] || product.variants[0]
  );

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.ghee-reveal', {
        y: 30,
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

      if (imgWrapRef.current) {
        gsap.fromTo(
          imgWrapRef.current.querySelector('img'),
          { scale: 1.08, yPercent: -3 },
          {
            scale: 1.0,
            yPercent: 3,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="ghee"
      ref={sectionRef}
      className="relative bg-[#F5EFE4] py-20 md:py-28 border-b border-[#DDD0B8]"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          {/* Cinematic Desi Ghee Photography */}
          <div className="lg:col-span-6 ghee-reveal">
            <div
              ref={imgWrapRef}
              className="relative w-full h-full min-h-[340px] lg:min-h-[520px] overflow-hidden rounded-sm border border-[#DDD0B8] bg-[#EBE1CF]"
            >
              <SafeImage
                src={product.image}
                alt="Pure golden granular Pakistani Desi Ghee scooped with a hammered brass spoon"
                fallbackLabel="Pure Bilona Desi Ghee"
                className="w-full h-full object-cover will-change-transform"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111F16]/60 via-transparent to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs text-[#FAF7F0]/90">
                <span>Pure Village Desi Ghee</span>
                <span className="tabular-nums font-medium">Rs. 3,700 / kg</span>
              </div>
            </div>
          </div>

          {/* Editorial Product Narrative & Purchase Controls */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="ghee-reveal text-xs font-medium tracking-[0.18em] uppercase text-[#875C3B]">
              Okara · Lahore · Depalpur · Basirpur
            </p>

            <h2
              className="ghee-reveal font-serif font-semibold text-[#1B3022] mt-4 leading-[1.1]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
            >
              Pure Desi Ghee
            </h2>

            <p className="ghee-reveal mt-5 text-base text-[#3A2314]/85 leading-relaxed max-w-xl">
              {product.description}
            </p>

            {/* Quiet unboxed tasting notes */}
            <div className="ghee-reveal mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#5C3A21]">
              {product.tastingNotes.map((note, idx) => (
                <span key={note} className="inline-flex items-center gap-3">
                  {idx > 0 && (
                    <span aria-hidden="true" className="text-[#C88A2B]">
                      ·
                    </span>
                  )}
                  <span>{note}</span>
                </span>
              ))}
            </div>

            {/* Clean Hairline Divider */}
            <div className="ghee-reveal my-8 h-px w-full bg-[#DDD0B8]" />

            {/* Size Selector */}
            <div className="ghee-reveal">
              <div className="text-xs font-medium text-[#5C3A21] mb-3">
                Choose Size (Rs. 3,700 per kg)
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const active = variant.id === selectedVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-4 py-2.5 text-sm font-medium rounded-sm border transition-colors whitespace-nowrap min-h-[44px] ${
                        active
                          ? 'bg-[#1B3022] text-[#FAF7F0] border-[#1B3022]'
                          : 'bg-[#FAF7F0] text-[#1B3022] border-[#DDD0B8] hover:border-[#875C3B]'
                      }`}
                    >
                      {variant.weight}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Price & Primary Actions */}
            <div className="ghee-reveal mt-8 flex flex-wrap items-center justify-between gap-6">
              <div>
                <div className="text-xs text-[#5C3A21]">
                  {selectedVariant.label}
                </div>
                <div className="text-3xl font-semibold text-[#1B3022] tabular-nums mt-0.5">
                  {formatPkr(selectedVariant.pricePkr)}
                </div>
              </div>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onAddToCart(product, selectedVariant, 1)}
                  className="px-7 py-3.5 text-sm font-semibold tracking-wide text-[#FAF7F0] bg-[#1B3022] hover:bg-[#25402E] rounded-sm transition-colors min-h-[48px] whitespace-nowrap"
                >
                  Add to Bag
                </button>
                <button
                  type="button"
                  onClick={() => onViewDetails(product)}
                  className="py-2 text-sm font-medium text-[#5C3A21] border-b border-[#5C3A21]/40 hover:border-[#C88A2B] hover:text-[#1B3022] transition-colors whitespace-nowrap"
                >
                  Full Details
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
