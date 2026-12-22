import { PRODUCTS } from '../data/products';
import { CartItem } from '../types/store';

export const LIMITS = {
  fullNameMin: 2,
  fullNameMax: 80,
  phoneMinDigits: 10,
  phoneMaxDigits: 15,
  phoneMaxLength: 20,
  cityMax: 60,
  addressMin: 8,
  addressMax: 240,
  notesMax: 240,
  paymentRefMax: 64,
  maxQuantityPerItem: 25,
  maxCartItems: 20,
} as const;

/** Strips ASCII control characters and trims surrounding whitespace. */
export function sanitizeText(value: string, maxLength: number): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLength);
}

/** Validates Pakistani / international phone numbers safely. */
export function isValidPhone(raw: string): boolean {
  const cleaned = raw.trim();
  if (!/^[0-9+\-\s()]{10,20}$/.test(cleaned)) return false;
  const digits = cleaned.replace(/\D/g, '');
  return digits.length >= LIMITS.phoneMinDigits && digits.length <= LIMITS.phoneMaxDigits;
}

/** Validates optional payment transaction references (alphanumeric, -, _, space). */
export function isValidPaymentRef(raw: string): boolean {
  if (!raw.trim()) return true;
  return /^[A-Za-z0-9\-_\s]{4,64}$/.test(raw.trim());
}

/** Ensures dynamic links only allow safe https/http schemes. */
export function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Rebuilds cart items strictly from the canonical PRODUCTS catalog.
 * Prevents tampered localStorage values from altering unit prices, names, or quantities.
 */
export function sanitizeCartItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const safeItems: CartItem[] = [];
  const seenKeys = new Set<string>();

  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const candidate = entry as Record<string, unknown>;
    const productId = typeof candidate.productId === 'string' ? candidate.productId : '';
    const variantId = typeof candidate.variantId === 'string' ? candidate.variantId : '';
    const rawQty = Number(candidate.quantity);

    if (!productId || !variantId || !Number.isFinite(rawQty)) continue;
    const qty = Math.min(LIMITS.maxQuantityPerItem, Math.max(1, Math.floor(rawQty)));

    const product = PRODUCTS.find((p) => p.id === productId);
    const variant = product?.variants.find((v) => v.id === variantId);
    if (!product || !variant) continue;

    const key = `${product.id}::${variant.id}`;
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);

    safeItems.push({
      productId: product.id,
      variantId: variant.id,
      name: product.name,
      variantLabel: variant.label,
      unitPricePkr: variant.pricePkr,
      image: product.image,
      quantity: qty,
    });

    if (safeItems.length >= LIMITS.maxCartItems) break;
  }

  return safeItems;
}

/** Uses cryptographically secure randomness when available for order references. */
export function generateOrderNumber(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = new Uint8Array(6);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  const suffix = Array.from(bytes, (b) => chars[b % chars.length]).join('');
  return `KA-${suffix}`;
}
