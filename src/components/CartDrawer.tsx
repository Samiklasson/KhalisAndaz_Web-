import { useEffect } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  FREE_DELIVERY_THRESHOLD_PKR,
  STANDARD_DELIVERY_FEE_PKR,
  formatPkr,
} from '../data/products';
import { CartItem } from '../types/store';
import { SafeImage } from './SafeImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQuantity: (productId: string, variantId: string, delta: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onProceedToCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPricePkr * item.quantity,
    0
  );
  const deliveryFee =
    items.length === 0 || subtotal >= FREE_DELIVERY_THRESHOLD_PKR
      ? 0
      : STANDARD_DELIVERY_FEE_PKR;
  const total = subtotal + deliveryFee;
  const remainingForFreeDelivery = Math.max(0, FREE_DELIVERY_THRESHOLD_PKR - subtotal);
  const progressPct = Math.min(100, (subtotal / FREE_DELIVERY_THRESHOLD_PKR) * 100);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping bag"
      className="fixed inset-0 z-50 flex justify-end bg-[#111F16]/65"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md h-full bg-[#FAF7F0] text-[#1B3022] flex flex-col border-l border-[#DDD0B8]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#DDD0B8] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#1B3022]">
              Your Shopping Bag
            </h2>
            <p className="text-xs text-[#875C3B] tabular-nums mt-0.5">
              {items.reduce((sum, i) => sum + i.quantity, 0)} item(s) in bag
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="inline-flex items-center justify-center w-10 h-10 text-[#1B3022] hover:bg-[#EBE1CF] rounded-sm transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free Delivery Progress */}
        {items.length > 0 && (
          <div className="px-6 py-3.5 bg-[#F5EFE4] border-b border-[#DDD0B8]">
            <div className="text-xs text-[#3A2314] mb-2">
              {remainingForFreeDelivery === 0 ? (
                <span className="font-semibold text-[#1B3022]">
                  You get free delivery.
                </span>
              ) : (
                <span>
                  Add{' '}
                  <strong className="tabular-nums font-semibold">
                    {formatPkr(remainingForFreeDelivery)}
                  </strong>{' '}
                  more for free delivery.
                </span>
              )}
            </div>
            <div className="w-full h-1.5 bg-[#DDD0B8] rounded-sm overflow-hidden">
              <div
                className="h-full bg-[#1B3022] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Item List */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <ShoppingBag className="w-10 h-10 text-[#875C3B]/60 mb-4" />
              <h3 className="font-serif text-2xl font-semibold text-[#1B3022]">
                Your bag is empty
              </h3>
              <p className="mt-2 text-sm text-[#5C3A21] max-w-xs">
                Explore pure desi ghee, organic Punjabi gur, raw forest honey, and
                traditional panjeeri.
              </p>
              <a
                href="#collection"
                onClick={onClose}
                className="mt-6 inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-[#FAF7F0] bg-[#1B3022] hover:bg-[#25402E] rounded-sm transition-colors"
              >
                Browse Collection
              </a>
            </div>
          ) : (
            <ul className="divide-y divide-[#EBE1CF]">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.variantId}`}
                  className="py-5 flex gap-4 items-start"
                >
                  <div className="w-20 h-20 rounded-sm overflow-hidden bg-[#EBE1CF] shrink-0">
                    <SafeImage
                      src={item.image}
                      alt={item.name}
                      fallbackLabel={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif text-lg font-semibold text-[#1B3022] leading-snug">
                          {item.name}
                        </h3>
                        <p className="text-xs text-[#875C3B] mt-0.5">
                          {item.variantLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.productId, item.variantId)}
                        aria-label={`Remove ${item.name} from bag`}
                        className="p-1.5 text-[#875C3B] hover:text-[#3A2314] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-3">
                      <div className="inline-flex items-center border border-[#DDD0B8] rounded-sm bg-[#F5EFE4]">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() =>
                            onUpdateQuantity(item.productId, item.variantId, -1)
                          }
                          className="w-8 h-8 inline-flex items-center justify-center text-[#1B3022] hover:bg-[#EBE1CF] transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() =>
                            onUpdateQuantity(item.productId, item.variantId, 1)
                          }
                          className="w-8 h-8 inline-flex items-center justify-center text-[#1B3022] hover:bg-[#EBE1CF] transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-[#1B3022] tabular-nums">
                        {formatPkr(item.unitPricePkr * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Totals & Checkout CTA */}
        {items.length > 0 && (
          <div className="px-6 py-5 bg-[#F5EFE4] border-t border-[#DDD0B8] space-y-4">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between text-[#5C3A21]">
                <dt>Subtotal</dt>
                <dd className="tabular-nums font-medium">{formatPkr(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-[#5C3A21]">
                <dt>Delivery (Nationwide)</dt>
                <dd className="tabular-nums font-medium">
                  {deliveryFee === 0 ? 'Free' : formatPkr(deliveryFee)}
                </dd>
              </div>
              <div className="pt-2 border-t border-[#DDD0B8] flex justify-between text-base font-semibold text-[#1B3022]">
                <dt>Total</dt>
                <dd className="tabular-nums">{formatPkr(total)}</dd>
              </div>
            </dl>

            <button
              type="button"
              onClick={onProceedToCheckout}
              className="w-full py-3.5 text-sm font-semibold tracking-wide text-[#111F16] bg-[#DBA044] hover:bg-[#E8BA6E] rounded-sm transition-colors min-h-[48px]"
            >
              Proceed to Checkout
            </button>
            <p className="text-center text-xs text-[#875C3B]">
              Cash on Delivery · Meezan Bank · JazzCash
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
