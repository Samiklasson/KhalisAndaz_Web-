import { Instagram, MapPin } from 'lucide-react';
import { INSTAGRAM_URL } from '../data/products';

interface FooterProps {
  onOpenCart: () => void;
  onOpenAdmin: () => void;
}

export function Footer({ onOpenCart, onOpenAdmin }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#111F16] text-[#F5EFE4] pt-16 pb-10 border-t border-[#F5EFE4]/10">
      <div className="max-w-7xl mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-[#F5EFE4]/12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <a
              href="#top"
              className="font-serif text-3xl font-semibold text-[#FAF7F0] tracking-tight"
            >
              KhalisAndaz
            </a>
            <p className="mt-4 text-sm text-[#F5EFE4]/72 leading-relaxed max-w-sm">
              Pure Desi Goodness. Honest Traditions. Fresh village food delivered across
              Pakistan.
            </p>

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#E8BA6E] hover:text-[#FAF7F0] transition-colors"
            >
              <Instagram className="w-4 h-4" />
              <span>@khalisandaz.pk</span>
            </a>
          </div>

          {/* Navigation Column */}
          <div className="md:col-span-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#E8BA6E]">
              Explore
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#F5EFE4]/78">
              <li>
                <a href="#ghee" className="hover:text-[#DBA044] transition-colors">
                  Pure Desi Ghee
                </a>
              </li>
              <li>
                <a href="#gur" className="hover:text-[#DBA044] transition-colors">
                  Organic Gur
                </a>
              </li>
              <li>
                <a href="#story" className="hover:text-[#DBA044] transition-colors">
                  Our Story
                </a>
              </li>
              <li>
                <a href="#collection" className="hover:text-[#DBA044] transition-colors">
                  Full Collection
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCart}
                  className="hover:text-[#DBA044] transition-colors"
                >
                  View Shopping Bag
                </button>
              </li>
            </ul>
          </div>

          {/* Delivery Column */}
          <div className="md:col-span-4">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#E8BA6E]">
              Delivery &amp; Care
            </h3>
            <div className="mt-4 space-y-3 text-sm text-[#F5EFE4]/78">
              <p className="inline-flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#DBA044] shrink-0 mt-0.5" />
                <span>
                  Crafted around Okara, Lahore, Depalpur &amp; Basirpur with nationwide
                  delivery across Pakistan.
                </span>
              </p>
              <p className="text-[#F5EFE4]/68">
                Cash on Delivery, Meezan Bank &amp; JazzCash · Free shipping over Rs. 5,000.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F5EFE4]/58">
          <p>© {year} KhalisAndaz. Crafted with honesty in Punjab.</p>
          <div className="flex items-center gap-4">
            <span>COD · Meezan Bank · JazzCash</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[#F5EFE4]/60 hover:text-[#E8BA6E] transition-colors underline underline-offset-4"
            >
              Admin Orders
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
