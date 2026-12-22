import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { formatPkr } from '../data/products';
import { Product, ProductVariant } from '../types/store';
import { SafeImage } from './SafeImage';

gsap.registerPlugin(ScrollTrigger);

interface TraditionalGurSectionProps {
  product: Product;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
  onViewDetails: (product: Product) => void;
}

const GUR_STEPS = [
  {
    step: '01',
    title: 'Fresh Sugarcane',
    detail: 'Sweet cane cut and pressed fresh in the village.',
  },
  {
    step: '02',
    title: 'Slow Cooking',
    detail: 'Cooked gently in wide pans with zero chemicals.',
  },
  {
    step: '03',
    title: 'Hand-Made Gur',
    detail: 'Shaped warm into pure golden blocks. No bleach or sugar.',
  },
];

export function TraditionalGurSection({
  product,
  onAddToCart,
  onViewDetails,
}: TraditionalGurSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const imgWrapRef = useRef<HTMLDivElement | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    product.variants[1] || product.variants[0]
  );

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.gur-reveal', {
        y: 28,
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
          { scale: 1.09, yPercent: -4 },
          {
            scale: 1.0,
            yPercent: 4,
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
      id="gur"
      ref={sectionRef}
      className="relative bg-[#1B3022] text-[#FAF7F0] py-20 md:py-28 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-stretch">
          {/* Narrative & Craft Steps */}
          <div className="lg:col-span-6 flex flex-col justify-between order-2 lg:order-1">
            <div>
              <p className="gur-reveal text-xs font-medium tracking-[0.18em] uppercase text-[#E8BA6E]">
                Fresh Winter Gur · {product.origin}
              </p>

              <h2
                className="gur-reveal font-serif font-semibold text-[#FAF7F0] mt-4 leading-[1.1]"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)' }}
              >
                Pure Desi Gur
              </h2>

              <p className="gur-reveal mt-5 text-base text-[#F5EFE4]/82 leading-relaxed max-w-xl">
                {product.description}
              </p>

              {/* Editorial craft steps separated by quiet hairlines */}
              <div className="gur-reveal mt-10 divide-y divide-[#F5EFE4]/14 border-t border-b border-[#F5EFE4]/14">
                {GUR_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="py-5 grid grid-cols-12 gap-4 items-baseline"
                  >
                    <span className="col-span-2 sm:col-span-1 text-xs font-semibold text-[#DBA044] tabular-nums">
                      {item.step}.
                    </span>
                    <div className="col-span-10 sm:col-span-11">
                      <h3 className="font-sans text-sm font-semibold text-[#FAF7F0]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm text-[#F5EFE4]/72 leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Purchase Module */}
            <div className="gur-reveal mt-9 flex flex-col gap-5">
              <div className="flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const active = variant.id === selectedVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-4 py-2 text-sm font-medium rounded-sm border transition-colors whitespace-nowrap min-h-[42px] ${
                        active
                          ? 'bg-[#DBA044] text-[#111F16] border-[#DBA044]'
                          : 'bg-transparent text-[#FAF7F0] border-[#F5EFE4]/25 hover:border-[#DBA044]'
                      }`}
                    >
                      {variant.weight}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-6">
                <div>
                  <div className="text-xs text-[#F5EFE4]/68">
                    {selectedVariant.label}
                  </div>
                  <div className="text-3xl font-semibold text-[#FAF7F0] tabular-nums mt-0.5">
                    {formatPkr(selectedVariant.pricePkr)}
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onAddToCart(product, selectedVariant, 1)}
                    className="px-7 py-3.5 text-sm font-semibold tracking-wide text-[#111F16] bg-[#DBA044] hover:bg-[#E8BA6E] rounded-sm transition-colors min-h-[48px] whitespace-nowrap"
                  >
                    Add to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => onViewDetails(product)}
                    className="py-2 text-sm font-medium text-[#F5EFE4]/85 border-b border-[#F5EFE4]/35 hover:border-[#DBA044] hover:text-[#DBA044] transition-colors whitespace-nowrap"
                  >
                    Full Details
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Sugarcane & Jaggery Parallax Visual */}
          <div className="lg:col-span-6 order-1 lg:order-2 gur-reveal">
            <div
              ref={imgWrapRef}
              className="relative w-full h-full min-h-[340px] lg:min-h-[540px] overflow-hidden rounded-sm border border-[#F5EFE4]/12 bg-[#111F16]"
            >
              <SafeImage
                src={product.image}
                alt="Traditional golden-brown Punjabi organic gur jaggery blocks beside freshly cut green sugarcane stalks"
                fallbackLabel="Organic Punjabi Gur"
                className="w-full h-full object-cover will-change-transform"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111F16]/65 via-transparent to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between text-xs text-[#F5EFE4]/88">
                <span>Fresh Cane Gur</span>
                <span>No Chemicals</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
