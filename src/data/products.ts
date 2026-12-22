import { Product, Testimonial } from '../types/store';

export const INSTAGRAM_URL =
  'https://www.instagram.com/khalisandaz.pk?fqnt=MWkyeWY3N2pjMzNlag==';

export const FREE_DELIVERY_THRESHOLD_PKR = 5000;
export const STANDARD_DELIVERY_FEE_PKR = 250;

export const HERO_IMAGE = '/src/assets/images/hero_punjabi_village_1797920802306.jpg';
export const STORY_IMAGE = '/src/assets/images/story_punjabi_tradition_1797920806000.jpg';

export const PRODUCTS: Product[] = [
  {
    id: 'desi-ghee',
    slug: 'pure-bilona-desi-ghee',
    name: 'Pure Desi Ghee',
    urduTitle: 'خالص دیسی گھی',
    category: 'dairy',
    categoryLabel: 'Dairy',
    shortTagline: 'Fresh village ghee made from pure milk.',
    description:
      'Pure, hand-churned desi ghee made from fresh village milk. Rich smell, golden color, and zero added oil or chemicals.',
    storyNote:
      'Made fresh in small batches from farms around Okara, Lahore, Depalpur, and Basirpur.',
    origin: 'Okara · Lahore · Depalpur · Basirpur',
    shelfLife: '9 months sealed',
    ingredients: '100% pure milk fat (desi butter).',
    storageTip: 'Keep closed in a cool, dry place. Always use a dry spoon.',
    tastingNotes: ['Fresh rich smell', 'Golden granular texture', 'Pure taste'],
    image: '/src/assets/images/product_desi_ghee_1797920803419.jpg',
    availability: 'Fresh batch ready',
    featured: true,
    variants: [
      { id: 'ghee-500g', label: '500g Glass Jar', weight: '500g', pricePkr: 1850 },
      { id: 'ghee-1kg', label: '1kg Family Jar', weight: '1kg', pricePkr: 3700 },
      { id: 'ghee-2kg', label: '2kg Pantry Tin', weight: '2kg', pricePkr: 7400 },
    ],
  },
  {
    id: 'organic-gur',
    slug: 'traditional-organic-gur',
    name: 'Organic Gur',
    urduTitle: 'دیسی گڑ',
    category: 'sweeteners',
    categoryLabel: 'Sweeteners',
    shortTagline: 'Pure village jaggery made from fresh sugarcane.',
    description:
      'Clean, natural gur made from fresh sugarcane juice. Cooked slowly with zero chemicals, no bleach, and no fake color.',
    storyNote: 'Hand-shaped while warm for rich natural sweetness.',
    origin: 'Punjab, Pakistan',
    shelfLife: '12 months',
    ingredients: '100% fresh sugarcane juice.',
    storageTip: 'Keep in a sealed jar or box away from damp air.',
    tastingNotes: ['Natural sweet taste', 'Soft rich bite', 'Clean tea mix'],
    image: '/src/assets/images/product_organic_gur_1797920803955.jpg',
    availability: 'Winter harvest',
    featured: true,
    variants: [
      { id: 'gur-500g', label: '500g Pack', weight: '500g', pricePkr: 320 },
      { id: 'gur-1kg', label: '1kg Pouch', weight: '1kg', pricePkr: 640 },
      { id: 'gur-2kg', label: '2kg Box', weight: '2kg', pricePkr: 1280 },
    ],
  },
  {
    id: 'pure-honey',
    slug: 'raw-sidr-honey',
    name: 'Pure Honey',
    urduTitle: 'خالص شہد',
    category: 'sweeteners',
    categoryLabel: 'Sweeteners',
    shortTagline: 'Raw, pure Sidr (Beri) honey with no sugar mix.',
    description:
      'Thick, raw honey taken straight from wild beri trees. Gently strained only — never heated and never mixed with sugar.',
    storyNote: 'Pure natural honey with a warm, sweet flavor.',
    origin: 'Potohar & Karak',
    shelfLife: 'Long lasting',
    ingredients: '100% pure raw Sidr honey.',
    storageTip: 'Keep at room temperature. If it thickens in winter, place jar in warm water.',
    tastingNotes: ['Thick golden pour', 'Warm sweet taste', '100% raw'],
    image: '/src/assets/images/product_pure_honey_1797920803953.jpg',
    availability: 'Fresh stock',
    variants: [
      { id: 'honey-350g', label: '350g Jar', weight: '350g', pricePkr: 1720 },
      { id: 'honey-500g', label: '500g Jar', weight: '500g', pricePkr: 2360 },
      { id: 'honey-1kg', label: '1kg Jar', weight: '1kg', pricePkr: 4480 },
    ],
  },
  {
    id: 'traditional-panjeeri',
    slug: 'homemade-desi-panjeeri',
    name: 'Traditional Panjeeri',
    urduTitle: 'روایتی پنجیری',
    category: 'pantry',
    categoryLabel: 'Pantry',
    shortTagline: 'Homemade panjeeri with desi ghee and dry fruits.',
    description:
      'Fresh homemade panjeeri cooked in our pure desi ghee with almonds, pistachios, makhana, seeds, and green cardamom.',
    storyNote: 'Made fresh every week — great for mornings, elders, and winter.',
    origin: 'Lahore & Punjab',
    shelfLife: '4 months sealed',
    ingredients:
      'Desi ghee, semolina, almonds, pistachios, makhana, melon seeds, gond, cane sugar, cardamom.',
    storageTip: 'Keep closed in a dry box. Enjoy with warm milk or tea.',
    tastingNotes: ['Pure ghee taste', 'Crunchy nuts', 'Fresh cardamom'],
    image: '/src/assets/images/product_panjeeri_1797920806343.jpg',
    availability: 'Made fresh weekly',
    variants: [
      { id: 'panjeeri-500g', label: '500g Tin', weight: '500g', pricePkr: 2310 },
      { id: 'panjeeri-1kg', label: '1kg Tin', weight: '1kg', pricePkr: 4620 },
      { id: 'panjeeri-2kg', label: '2kg Tin', weight: '2kg', pricePkr: 9240 },
    ],
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'Ayesha Siddiqui',
    city: 'Lahore',
    productPurchased: 'Pure Desi Ghee · 1kg',
    quote:
      'The smell feels just like homemade village ghee. Very clean, tasty, and light on parathas.',
    rating: 5,
  },
  {
    id: 't2',
    name: 'Usman Tariq',
    city: 'Islamabad',
    productPurchased: 'Organic Gur · 2kg',
    quote:
      'Clean and natural taste. It melts smoothly in evening chai without any bitter aftertaste.',
    rating: 5,
  },
  {
    id: 't3',
    name: 'Sana Farooq',
    city: 'Karachi',
    productPurchased: 'Traditional Panjeeri · 1kg',
    quote:
      'Lots of real nuts and pure ghee in every bite. My family loved it so much we ordered again.',
    rating: 5,
  },
];

export const PAKISTAN_CITIES = [
  'Okara',
  'Lahore',
  'Depalpur',
  'Basirpur',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Sargodha',
  'Hyderabad',
  'Bahawalpur',
  'Abbottabad',
  'Other City',
];

export const PAYMENT_ACCOUNT_DETAILS = {
  meezan: {
    bankName: 'Meezan Bank',
    accountTitle: 'Muhammad Sami Ullah',
    accountNumber: '00300113813821',
  },
  jazzcash: {
    serviceName: 'JazzCash',
    accountTitle: 'Muhammad Sami Ullah Yousaf',
    accountNumber: '03486938130',
  },
};

export function formatPkr(amount: number): string {
  return `Rs. ${amount.toLocaleString('en-PK')}`;
}
