export type ProductCategory = 'all' | 'dairy' | 'sweeteners' | 'pantry';

export type PaymentMethod =
  | 'Cash on Delivery'
  | 'Meezan Bank Transfer'
  | 'JazzCash';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface ProductVariant {
  id: string;
  label: string;
  weight: string;
  pricePkr: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  urduTitle: string;
  category: Exclude<ProductCategory, 'all'>;
  categoryLabel: string;
  shortTagline: string;
  description: string;
  storyNote: string;
  origin: string;
  shelfLife: string;
  ingredients: string;
  storageTip: string;
  tastingNotes: string[];
  image: string;
  availability: string;
  featured?: boolean;
  variants: ProductVariant[];
}

export interface CartItem {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  unitPricePkr: number;
  image: string;
  quantity: number;
}

export interface Testimonial {
  id: string;
  name: string;
  city: string;
  productPurchased: string;
  quote: string;
  rating: number;
}

export interface OrderRecord {
  orderNumber: string;
  placedAt: string;
  customer: {
    fullName: string;
    phone: string;
    city: string;
    address: string;
    notes?: string;
  };
  items: CartItem[];
  subtotalPkr: number;
  deliveryFeePkr: number;
  totalPkr: number;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  paymentSenderName?: string;
  paymentSenderNumber?: string;
  savedToCloud?: boolean;
}

export interface StoredOrderDoc {
  orderNumber: string;
  fullName: string;
  phone: string;
  city: string;
  address: string;
  notes?: string;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  paymentSenderName?: string;
  paymentSenderNumber?: string;
  paymentVerified: boolean;
  paymentVerifiedBy?: string;
  paymentVerifiedAt?: { seconds: number; nanoseconds: number } | null;
  status: OrderStatus;
  adminNote?: string;
  itemCount: number;
  itemsSummary: string;
  subtotalPkr: number;
  deliveryFeePkr: number;
  totalPkr: number;
  createdAt?: { seconds: number; nanoseconds: number } | null;
  updatedAt?: { seconds: number; nanoseconds: number } | null;
}

export interface StoredOrderItemDoc {
  productId: string;
  variantId: string;
  name: string;
  variantLabel: string;
  unitPricePkr: number;
  quantity: number;
  lineTotalPkr: number;
}
