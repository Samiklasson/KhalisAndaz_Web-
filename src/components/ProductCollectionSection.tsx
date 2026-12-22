import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Plus } from 'lucide-react';
import { formatPkr } from '../data/products';
import { Product, ProductCategory, ProductVariant } from '../types/store';
import { SafeImage } from './SafeImage';

gsap.registerPlugin(ScrollTrigger);

interface ProductCollectionSectionProps {
  products: Product[];
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
  onViewDetails: (product: Product) => void;
}

type FilterValue = 'all' | ProductCategory;

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: 'all', label: 'All Goods' },
  { value: 'dairy', label: 'Dairy' },
  { value: 'sweeteners', label: 'Sweeteners' },
  { value: 'pantry', label: 'Pantry' },
];

export function ProductCollectionSection({
  products,
  onAddToCart,
  onViewDetails,
}: ProductCollectionSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeFilter, setActiveFilter] = useState<FilterValue>('all');
  const [selectedVariants, setSelectedVariants] = useState<Record<string, string>>(() =>
    Object.fromEntries(products.map((p) => [p.id, p.variants[0].id]))
  );

  const visibleProducts =
    activeFilter === 'all'
      ? products
      : products.filter((p) => p.category === activeFilter);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.collection-header', {
        y: 24,
        opacity: 0,
        duration: 0.75,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 80%',
          once: true,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="collection"
      ref={sectionRef}
      className="bg-[#F5EFE4] py-20 md:py-28 border-b border-[#DDD0B8]"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        {/* Header & Interactive Filter Controls */}
        <div className="collection-header flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#DDD0B8]">
          <div>
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#875C3B]">
              Our Shop
            </p>
            <h2
              className="font-serif font-semibold text-[#1B3022] mt-3 leading-[1.1]"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.25rem)' }}
            >
              Our Products
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter products by category"
            className="inline-flex items-center gap-1 p-1 bg-[#EBE1CF] rounded-sm self-start md:self-auto"
          >
            {FILTERS.map((f) => {
              const active = activeFilter === f.value;
              return (
                <button
                  key={f.value}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveFilter(f.value)}
                  className={`px-4 py-2 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap shrink-0 min-h-[38px] ${
                    active
                      ? 'bg-[#1B3022] text-[#FAF7F0]'
                      : 'text-[#3A2314] hover:text-[#1B3022]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {visibleProducts.map((product) => {
            const activeVariant =
              product.variants.find((v) => v.id === selectedVariants[product.id]) ||
              product.variants[0];

            return (
              <article
                key={product.id}
                className="group flex flex-col bg-[#FAF7F0] rounded-sm border border-[#DDD0B8] overflow-hidden transition-transform duration-200 hover:-translate-y-0.5"
              >
                {/* Product Photography */}
                <button
                  type="button"
                  onClick={() => onViewDetails(product)}
                  className="relative w-full aspect-[4/3] overflow-hidden bg-[#EBE1CF] text-left"
                  aria-label={`View details for ${product.name}`}
                >
                  <SafeImage
                    src={product.image}
                    alt={`${product.name} — ${product.shortTagline}`}
                    fallbackLabel={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </button>

                {/* Uniform Card Body */}
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#875C3B]">
                      <span>{product.categoryLabel}</span>
                      <span>{product.availability}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onViewDetails(product)}
                      className="mt-2 text-left block w-full"
                    >
                      <h3 className="font-serif text-2xl font-semibold text-[#1B3022] group-hover:text-[#5C3A21] transition-colors leading-tight">
                        {product.name}
                      </h3>
                    </button>

                    <p className="mt-2 text-sm text-[#3A2314]/80 leading-relaxed">
                      {product.shortTagline}
                    </p>
                  </div>

                  {/* Contiguous Size + Price + Action Row */}
                  <div className="mt-6 pt-4 border-t border-[#EBE1CF]">
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {product.variants.map((variant) => {
                        const isSelected = variant.id === activeVariant.id;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            onClick={() =>
                              setSelectedVariants((prev) => ({
                                ...prev,
                                [product.id]: variant.id,
                              }))
                            }
                            className={`px-2.5 py-1 text-xs font-medium rounded-sm border transition-colors whitespace-nowrap ${
                              isSelected
                                ? 'bg-[#1B3022] text-[#FAF7F0] border-[#1B3022]'
                                : 'bg-transparent text-[#5C3A21] border-[#DDD0B8] hover:border-[#5C3A21]'
                            }`}
                          >
                            {variant.weight}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-lg font-semibold text-[#1B3022] tabular-nums">
                        {formatPkr(activeVariant.pricePkr)}
                      </span>

                      <button
                        type="button"
                        onClick={() => onAddToCart(product, activeVariant, 1)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#FAF7F0] bg-[#1B3022] hover:bg-[#25402E] rounded-sm transition-colors whitespace-nowrap min-h-[40px]"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Quiet Delivery Terms Note */}
        <div className="mt-10 text-center text-sm text-[#5C3A21]">
          Free delivery over Rs. 5,000 · Cash on Delivery, Meezan Bank &amp; JazzCash
        </div>
      </div>
    </section>
  );
}
