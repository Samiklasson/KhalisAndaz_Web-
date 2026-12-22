import { useEffect, useState } from 'react';
import { Minus, Plus, X } from 'lucide-react';
import { formatPkr } from '../data/products';
import { Product, ProductVariant } from '../types/store';
import { SafeImage } from './SafeImage';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0]);
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [product, onClose]);

  if (!product || !selectedVariant) return null;

  const lineTotal = selectedVariant.pricePkr * quantity;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#111F16]/75"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-[#FAF7F0] text-[#1B3022] rounded-sm border border-[#DDD0B8]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-10 h-10 bg-[#FAF7F0]/90 text-[#1B3022] border border-[#DDD0B8] rounded-sm hover:bg-[#1B3022] hover:text-[#FAF7F0] transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 items-stretch">
          {/* Left: Product Image */}
          <div className="md:col-span-6 bg-[#EBE1CF] min-h-[280px] md:min-h-[500px]">
            <SafeImage
              src={product.image}
              alt={product.name}
              fallbackLabel={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Right: Contiguous Purchase Module */}
          <div className="md:col-span-6 p-6 md:p-8 flex flex-col justify-between">
            <div>
              <div className="text-xs font-medium text-[#875C3B] tracking-wide">
                {product.categoryLabel} · {product.origin}
              </div>

              <h2
                id="pdp-title"
                className="font-serif text-3xl md:text-4xl font-semibold text-[#1B3022] mt-2 leading-tight"
              >
                {product.name}
              </h2>

              <p className="mt-1 text-base text-[#5C3A21]">{product.urduTitle}</p>

              <p className="mt-4 text-sm text-[#3A2314]/88 leading-relaxed">
                {product.description}
              </p>

              <p className="mt-3 text-sm text-[#5C3A21] leading-relaxed italic">
                {product.storyNote}
              </p>

              {/* Key specs */}
              <dl className="mt-6 pt-5 border-t border-[#DDD0B8] space-y-2.5 text-sm">
                <div className="grid grid-cols-3 gap-2">
                  <dt className="text-[#875C3B]">Ingredients</dt>
                  <dd className="col-span-2 text-[#1B3022]">{product.ingredients}</dd>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <dt className="text-[#875C3B]">Shelf Life</dt>
                  <dd className="col-span-2 text-[#1B3022]">{product.shelfLife}</dd>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <dt className="text-[#875C3B]">Storage</dt>
                  <dd className="col-span-2 text-[#1B3022]">{product.storageTip}</dd>
                </div>
              </dl>
            </div>

            {/* Purchase Controls */}
            <div className="mt-8 pt-6 border-t border-[#DDD0B8]">
              <div className="text-xs font-medium text-[#5C3A21] mb-2.5">
                Choose Size
              </div>
              <div className="flex flex-wrap gap-2 mb-5">
                {product.variants.map((variant) => {
                  const active = variant.id === selectedVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariant(variant)}
                      className={`px-3.5 py-2 text-xs font-semibold rounded-sm border transition-colors whitespace-nowrap min-h-[40px] ${
                        active
                          ? 'bg-[#1B3022] text-[#FAF7F0] border-[#1B3022]'
                          : 'bg-transparent text-[#1B3022] border-[#DDD0B8] hover:border-[#5C3A21]'
                      }`}
                    >
                      {variant.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-4 mb-5">
                <div className="inline-flex items-center border border-[#DDD0B8] rounded-sm bg-[#F5EFE4]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 inline-flex items-center justify-center text-[#1B3022] hover:bg-[#EBE1CF] transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQuantity((q) => q + 1)}
                    className="w-10 h-10 inline-flex items-center justify-center text-[#1B3022] hover:bg-[#EBE1CF] transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-right">
                  <div className="text-xs text-[#875C3B]">Total</div>
                  <div className="text-2xl font-semibold text-[#1B3022] tabular-nums">
                    {formatPkr(lineTotal)}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, selectedVariant, quantity);
                  onClose();
                }}
                className="w-full py-3.5 text-sm font-semibold tracking-wide text-[#FAF7F0] bg-[#1B3022] hover:bg-[#25402E] rounded-sm transition-colors min-h-[48px]"
              >
                Add to Bag — {formatPkr(lineTotal)}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
