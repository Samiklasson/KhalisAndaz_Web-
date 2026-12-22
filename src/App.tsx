import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminOrdersModal } from './components/AdminOrdersModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FeaturedGheeSection } from './components/FeaturedGheeSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OurStorySection } from './components/OurStorySection';
import { ProductCollectionSection } from './components/ProductCollectionSection';
import { ProductDetailModal } from './components/ProductDetailModal';
import { TestimonialsSection } from './components/TestimonialsSection';
import { Toast } from './components/Toast';
import { TraditionalGurSection } from './components/TraditionalGurSection';
import { PRODUCTS } from './data/products';
import { testConnection } from './firebase';
import { CartItem, OrderRecord, Product, ProductVariant } from './types/store';
import { LIMITS, sanitizeCartItems } from './utils/security';

const CART_STORAGE_KEY = 'khalisandaz_cart_v1';

function loadInitialCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeCartItems(JSON.parse(raw));
  } catch {
    return [];
  }
}

export default function App() {
  const [cart, setCart] = useState<CartItem[]>(loadInitialCart);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Verify Firestore connectivity on startup
  useEffect(() => {
    void testConnection();
  }, []);

  // Persist cart in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors in restricted browsing contexts
    }
  }, [cart]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3400);
  }, []);

  const handleAddToCart = useCallback(
    (product: Product, variant: ProductVariant, quantity: number) => {
      const safeQty = Math.min(LIMITS.maxQuantityPerItem, Math.max(1, Math.floor(Number.isFinite(quantity) ? quantity : 1)));
      setCart((prev) => {
        const canonicalProduct = PRODUCTS.find((p) => p.id === product.id);
        const canonicalVariant = canonicalProduct?.variants.find((v) => v.id === variant.id);
        if (!canonicalProduct || !canonicalVariant) return prev;
        const idx = prev.findIndex((i) => i.productId === canonicalProduct.id && i.variantId === canonicalVariant.id);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], unitPricePkr: canonicalVariant.pricePkr, quantity: Math.min(LIMITS.maxQuantityPerItem, next[idx].quantity + safeQty) };
          return next;
        }
        if (prev.length >= LIMITS.maxCartItems) return prev;
        return [...prev, { productId: canonicalProduct.id, variantId: canonicalVariant.id, name: canonicalProduct.name, variantLabel: canonicalVariant.label, unitPricePkr: canonicalVariant.pricePkr, image: canonicalProduct.image, quantity: safeQty }];
      });
      showToast(`Added ${product.name} (${variant.weight}) to your bag`);
    },
    [showToast]
  );

  const handleUpdateQuantity = useCallback(
    (productId: string, variantId: string, delta: number) => {
      setCart((prev) =>
        prev
          .map((item) =>
            item.productId === productId && item.variantId === variantId
              ? { ...item, quantity: Math.min(LIMITS.maxQuantityPerItem, item.quantity + delta) }
              : item
          )
          .filter((item) => item.quantity > 0)
      );
    },
    []
  );

  const handleRemoveItem = useCallback((productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.variantId === variantId)
      )
    );
  }, []);

  const handleProceedToCheckout = useCallback(() => {
    setCartOpen(false);
    setConfirmedOrder(null);
    setCheckoutOpen(true);
  }, []);

  const handleConfirmOrder = useCallback((order: OrderRecord) => {
    setConfirmedOrder(order);
    setCart([]);
    try {
      window.localStorage.removeItem(CART_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const handleContinueShopping = useCallback(() => {
    setCheckoutOpen(false);
    setConfirmedOrder(null);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const gheeProduct = PRODUCTS.find((p) => p.id === 'desi-ghee') || PRODUCTS[0];
  const gurProduct = PRODUCTS.find((p) => p.id === 'organic-gur') || PRODUCTS[1];

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#F5EFE4] text-[#1B3022]">
        <Header cartCount={cartCount} onOpenCart={() => setCartOpen(true)} />

        <main className="flex-1">
          <HeroSection />

          <FeaturedGheeSection
            product={gheeProduct}
            onAddToCart={handleAddToCart}
            onViewDetails={setActiveProduct}
          />

          <TraditionalGurSection
            product={gurProduct}
            onAddToCart={handleAddToCart}
            onViewDetails={setActiveProduct}
          />

          <OurStorySection />

          <ProductCollectionSection
            products={PRODUCTS}
            onAddToCart={handleAddToCart}
            onViewDetails={setActiveProduct}
          />

          <TestimonialsSection />
        </main>

        <Footer
          onOpenCart={() => setCartOpen(true)}
          onOpenAdmin={() => setAdminOpen(true)}
        />

        <ProductDetailModal
          product={activeProduct}
          onClose={() => setActiveProduct(null)}
          onAddToCart={handleAddToCart}
        />

        <CartDrawer
          isOpen={cartOpen}
          items={cart}
          onClose={() => setCartOpen(false)}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onProceedToCheckout={handleProceedToCheckout}
        />

        <CheckoutModal
          isOpen={checkoutOpen}
          items={cart}
          confirmedOrder={confirmedOrder}
          onClose={() => setCheckoutOpen(false)}
          onConfirmOrder={handleConfirmOrder}
          onContinueShopping={handleContinueShopping}
        />

        <AdminOrdersModal
          isOpen={adminOpen}
          onClose={() => setAdminOpen(false)}
        />

        <Toast
          message={toastMessage}
          onViewBag={() => {
            setToastMessage(null);
            setCartOpen(true);
          }}
        />
      </div>
    </ErrorBoundary>
  );
}
