import { Product, ProductReview, ProductRatingAggregate, RatingDistribution } from '../types';

export function computeReviewAggregate(productId: string, reviewList: ProductReview[]): ProductRatingAggregate {
  const distribution: RatingDistribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  const productReviews = reviewList.filter(r => r.productId === productId);

  if (productReviews.length === 0) {
    return {
      productId,
      averageRating: 0,
      reviewCount: 0,
      distribution
    };
  }

  let sum = 0;
  for (const rev of productReviews) {
    const clamped = Math.min(5, Math.max(1, Math.round(rev.rating))) as 1 | 2 | 3 | 4 | 5;
    distribution[clamped] += 1;
    sum += clamped;
  }

  return {
    productId,
    averageRating: Math.round((sum / productReviews.length) * 10) / 10,
    reviewCount: productReviews.length,
    distribution
  };
}

export const INITIAL_REVIEWS: ProductReview[] = [
  {
    id: 'rev-001',
    productId: 'prod-001',
    userId: 'usr-101',
    userName: 'Marcus Sterling',
    rating: 5,
    title: 'Better soundstage and ANC than Sony or Bose',
    comment: 'The noise cancellation completely blocks airplane cabin roar and subway trains. The titanium drivers produce punchy sub-bass without muddying mid-range vocals. Truly phenomenal build quality.',
    verifiedPurchase: true,
    createdAt: '2026-10-18T14:32:00Z'
  },
  {
    id: 'rev-002',
    productId: 'prod-001',
    userId: 'usr-102',
    userName: 'Elena Rostova',
    rating: 5,
    title: 'Extremely comfortable for all-day coding sessions',
    comment: 'Wore these for an 8-hour sprint without any crown pressure or ear fatigue. USB-C lossless audio when plugged into my laptop makes music sound remarkably crisp.',
    verifiedPurchase: true,
    createdAt: '2026-10-24T09:15:00Z'
  },
  {
    id: 'rev-003',
    productId: 'prod-001',
    userId: 'usr-105',
    userName: 'Liam OConnor',
    rating: 4,
    title: 'Great acoustics, slightly snug clamping force at first',
    comment: 'Battery easily lasts a full work week without charging. Clamping force relaxed nicely after 3 days of wear. Multipoint Bluetooth switches seamlessly between phone and laptop.',
    verifiedPurchase: true,
    createdAt: '2026-10-29T18:10:00Z'
  },
  {
    id: 'rev-004',
    productId: 'prod-001',
    userId: 'usr-106',
    userName: 'Priya Nair',
    rating: 5,
    title: 'Studio-grade clarity on calls and music',
    comment: 'The 8 beamforming mics keep my voice crystal clear even walking down windy streets. Worth every dollar.',
    verifiedPurchase: true,
    createdAt: '2026-11-01T11:20:00Z'
  },
  {
    id: 'rev-005',
    productId: 'prod-001',
    userId: 'usr-107',
    userName: 'Daniel Park',
    rating: 5,
    title: 'Best travel headphones I have ever owned',
    comment: 'Foldable case is compact and rugged. Transparency mode sounds completely natural when ordering coffee.',
    verifiedPurchase: true,
    createdAt: '2026-11-04T15:05:00Z'
  },
  {
    id: 'rev-006',
    productId: 'prod-002',
    userId: 'usr-103',
    userName: 'Devon Chen',
    rating: 5,
    title: 'Superb responsive cushioning',
    comment: 'Ran a 10K road race in these right out of the box with zero blisters. The orange accents look incredible in natural daylight. Fit is true to size.',
    verifiedPurchase: true,
    createdAt: '2026-11-02T16:40:00Z'
  },
  {
    id: 'rev-007',
    productId: 'prod-002',
    userId: 'usr-108',
    userName: 'Hannah Brooks',
    rating: 4,
    title: 'Lightweight and breathable knit',
    comment: 'Keeps my feet cool during tempo runs. Wish the laces were slightly shorter, otherwise a 5-star daily trainer.',
    verifiedPurchase: true,
    createdAt: '2026-11-06T08:45:00Z'
  },
  {
    id: 'rev-008',
    productId: 'prod-002',
    userId: 'usr-109',
    userName: 'Victor Alvarez',
    rating: 5,
    title: 'Great grip on wet pavement',
    comment: 'The carbon rubber outsole holds confidently even after rain. Super snappy energy return.',
    verifiedPurchase: true,
    createdAt: '2026-11-08T12:10:00Z'
  },
  {
    id: 'rev-009',
    productId: 'prod-003',
    userId: 'usr-104',
    userName: 'Sarah Jenkins',
    rating: 5,
    title: 'Gorgeous centerpiece on the coffee counter',
    comment: 'Consistent drawdown times every single morning. The matte ceramic retains heat much better than plastic drippers. Packaged with great care.',
    verifiedPurchase: true,
    createdAt: '2026-11-05T08:20:00Z'
  },
  {
    id: 'rev-010',
    productId: 'prod-003',
    userId: 'usr-110',
    userName: 'Noah Lindqvist',
    rating: 5,
    title: 'Clean pour spout with zero drips',
    comment: 'Borosilicate carafe feels sturdy yet refined. Makes brewing 2 cups for morning meetings effortless.',
    verifiedPurchase: true,
    createdAt: '2026-11-07T07:50:00Z'
  },
  {
    id: 'rev-011',
    productId: 'prod-004',
    userId: 'usr-111',
    userName: 'Arjun Mehta',
    rating: 5,
    title: 'Compiles massive monorepos without spinning the fans',
    comment: 'The 16.2-inch Mini-LED display is breathtaking for color grading and code review. 36GB unified memory handles Docker + local LLMs effortlessly.',
    verifiedPurchase: true,
    createdAt: '2026-10-20T19:00:00Z'
  },
  {
    id: 'rev-012',
    productId: 'prod-004',
    userId: 'usr-112',
    userName: 'Claire Moreau',
    rating: 5,
    title: 'Unmatched battery longevity',
    comment: 'Full day of Figma and video calls on battery with 35% left at dinner.',
    verifiedPurchase: true,
    createdAt: '2026-11-03T13:15:00Z'
  },
  {
    id: 'rev-013',
    productId: 'prod-005',
    userId: 'usr-113',
    userName: 'Sofia Patel',
    rating: 5,
    title: 'Saved my winter moisture barrier',
    comment: 'Absorbs fast without any sticky residue. Zero fragrance irritation on sensitive skin.',
    verifiedPurchase: true,
    createdAt: '2026-10-28T20:10:00Z'
  },
  {
    id: 'rev-014',
    productId: 'prod-005',
    userId: 'usr-114',
    userName: 'Maya Lin',
    rating: 4,
    title: 'Plumping hydration all day',
    comment: 'Layers smoothly under mineral sunscreen. Dropper dispenses the exact right amount.',
    verifiedPurchase: true,
    createdAt: '2026-11-02T09:30:00Z'
  },
  {
    id: 'rev-015',
    productId: 'prod-006',
    userId: 'usr-115',
    userName: 'Oliver Grant',
    rating: 5,
    title: 'Solid oak grain and clever cable channel',
    comment: 'Assembled in 15 minutes with rock-solid steel legs. The felt-lined drawer is a thoughtful touch.',
    verifiedPurchase: true,
    createdAt: '2026-10-22T11:40:00Z'
  },
  {
    id: 'rev-016',
    productId: 'prod-006',
    userId: 'usr-116',
    userName: 'Rachel Kim',
    rating: 4,
    title: 'Clean Scandinavian lines',
    comment: 'Looks great in our home studio. Packaging was heavy so grab a friend to carry it upstairs.',
    verifiedPurchase: true,
    createdAt: '2026-11-01T14:00:00Z'
  },
  {
    id: 'rev-017',
    productId: 'prod-007',
    userId: 'usr-117',
    userName: 'Julian Vance',
    rating: 5,
    title: 'Heavyweight Merino with zero itch',
    comment: 'Rich texture and substantial horn buttons. Layers cleanly over a crisp oxford shirt.',
    verifiedPurchase: true,
    createdAt: '2026-10-30T17:25:00Z'
  },
  {
    id: 'rev-018',
    productId: 'prod-008',
    userId: 'usr-118',
    userName: 'Kevin Zhao',
    rating: 5,
    title: 'True blacks and 144Hz fluidity',
    comment: 'Single USB-C cable charges my workstation and drives 4K 144Hz simultaneously. Factory calibration is spot on.',
    verifiedPurchase: true,
    createdAt: '2026-11-04T21:15:00Z'
  },
  {
    id: 'rev-019',
    productId: 'prod-008',
    userId: 'usr-119',
    userName: 'Tessa Wright',
    rating: 4,
    title: 'Amazing contrast for late-night editing',
    comment: 'Zero blooming around white text on dark backgrounds. Stand has great height adjustment.',
    verifiedPurchase: true,
    createdAt: '2026-11-07T16:05:00Z'
  },
  {
    id: 'rev-020',
    productId: 'prod-009',
    userId: 'usr-120',
    userName: 'Amira Hassan',
    rating: 5,
    title: 'Complex, warm, and long-lasting sillage',
    comment: 'Lasts 10+ hours on skin. The smoked oud balances the Damascus rose so it never feels overly sweet.',
    verifiedPurchase: true,
    createdAt: '2026-10-25T19:45:00Z'
  },
  {
    id: 'rev-021',
    productId: 'prod-010',
    userId: 'usr-121',
    userName: 'Benito Morales',
    rating: 5,
    title: 'Heirloom-quality sourdough vessel',
    comment: 'Bakes crusty boules and simmers stews evenly. Enamel cleans up effortlessly after soaking.',
    verifiedPurchase: true,
    createdAt: '2026-11-03T18:30:00Z'
  },
  {
    id: 'rev-022',
    productId: 'prod-010',
    userId: 'usr-122',
    userName: 'Laura Bennett',
    rating: 5,
    title: 'Gorgeous Cobalt Blue finish',
    comment: 'Goes straight from stovetop to dining table. Great lid seal.',
    verifiedPurchase: true,
    createdAt: '2026-11-06T12:20:00Z'
  },
  {
    id: 'rev-023',
    productId: 'prod-011',
    userId: 'usr-123',
    userName: 'Chloe Laurent',
    rating: 5,
    title: 'Stands upright on its own',
    comment: 'Heavy 24oz canvas keeps its structure even with a 15-inch laptop inside. Vachetta leather straps develop a lovely patina.',
    verifiedPurchase: true,
    createdAt: '2026-10-27T10:15:00Z'
  },
  {
    id: 'rev-024',
    productId: 'prod-012',
    userId: 'usr-124',
    userName: 'Samir K.',
    rating: 4,
    title: 'Whisper quiet and easy top-fill tank',
    comment: 'Can barely hear it running in the bedroom. Auto humidity sensor keeps our room right around 45%.',
    verifiedPurchase: true,
    createdAt: '2026-11-05T22:10:00Z'
  },
  {
    id: 'rev-025',
    productId: 'prod-012',
    userId: 'usr-125',
    userName: 'Grace Liu',
    rating: 5,
    title: 'Essential oil tray works great',
    comment: 'Easy to clean wide opening and subtle warm night-light.',
    verifiedPurchase: true,
    createdAt: '2026-11-08T07:40:00Z'
  }
];

const BASE_PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    title: 'Aura Pro Studio Wireless ANC Headphones',
    brand: 'AcoustiQ',
    description: 'Flagship active noise cancellation headphones with custom 40mm titanium drivers, 45-hour battery life, spatial audio tracking, and ultra-plush memory foam ear cushions.',
    category: 'Electronics',
    price: 279,
    originalPrice: 349,
    discountPercent: 20,
    rating: 4.8,
    reviewCount: 5,
    inStock: true,
    inventoryCount: 42,
    imageUrl: '/src/assets/images/product_smart_headphones_1794497790791.jpg',
    galleryImages: [
      '/src/assets/images/product_smart_headphones_1794497790791.jpg',
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80'
    ],
    specs: [
      { name: 'Driver Size', value: '40mm Titanium Dome' },
      { name: 'Battery Runtime', value: 'Up to 45 Hours (ANC On)' },
      { name: 'Connectivity', value: 'Bluetooth 5.4 + USB-C Hi-Res Lossless' },
      { name: 'Weight', value: '254g' },
      { name: 'Microphones', value: '8 Beamforming Microphones with AI Wind Filter' }
    ],
    tags: ['ANC', 'Wireless', 'Audiophile', 'Hi-Res Audio', 'Best Seller'],
    featured: true,
    trending: true,
    badge: 'Best Seller',
    colors: ['Midnight Black', 'Slate Silver', 'Alpine Cream']
  },
  {
    id: 'prod-002',
    title: 'AeroKnit Solar Dynamic Athletic Sneakers',
    brand: 'Stratus Performance',
    description: 'Precision engineered running and lifestyle sneakers featuring breathable structural mesh, dual-density responsive foam midsole, and high-traction carbon rubber outsole.',
    category: 'Fashion',
    price: 139,
    originalPrice: 175,
    discountPercent: 21,
    rating: 4.7,
    reviewCount: 3,
    inStock: true,
    inventoryCount: 35,
    imageUrl: '/src/assets/images/product_designer_sneaker_1794497790158.jpg',
    galleryImages: [
      '/src/assets/images/product_designer_sneaker_1794497790158.jpg',
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'
    ],
    specs: [
      { name: 'Upper Material', value: 'Engineered AeroKnit with Solar Overlays' },
      { name: 'Midsole Technology', value: 'StratusFoam Carbon-Infused Cushioning' },
      { name: 'Drop', value: '8mm' },
      { name: 'Intended Use', value: 'Road Running, HIIT & Daily Streetwear' }
    ],
    tags: ['Footwear', 'Running', 'Breathable', 'Streetwear', 'Performance'],
    featured: true,
    trending: true,
    badge: 'Trending',
    colors: ['Solar Orange / Navy', 'Monochrome Charcoal', 'Ghost White'],
    sizes: ['US 8', 'US 9', 'US 10', 'US 11', 'US 12']
  },
  {
    id: 'prod-003',
    title: 'Artisan Matte Ceramic Pour-Over & Carafe Set',
    brand: 'Nørdic Brew',
    description: 'Hand-glazed matte stoneware ceramic coffee dripper paired with a heat-resistant 600ml borosilicate glass decanter. Calibrated interior spiral ribs for optimal brew extraction.',
    category: 'Home',
    price: 58,
    originalPrice: 72,
    discountPercent: 19,
    rating: 5.0,
    reviewCount: 2,
    inStock: true,
    inventoryCount: 19,
    imageUrl: '/src/assets/images/product_ceramic_pourover_1794497789765.jpg',
    galleryImages: [
      '/src/assets/images/product_ceramic_pourover_1794497789765.jpg',
      'https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=800&q=80'
    ],
    specs: [
      { name: 'Capacity', value: '600ml (2-4 Cups)' },
      { name: 'Dripper Material', value: 'High-fire Stoneware Ceramic' },
      { name: 'Server Glass', value: 'Heat-resistant Borosilicate' },
      { name: 'Dishwasher Safe', value: 'Yes' }
    ],
    tags: ['Coffee', 'Kitchen', 'Stoneware', 'Scandi Minimal', 'Home Barista'],
    featured: true,
    trending: false,
    badge: 'Editor Pick',
    colors: ['Matte Charcoal', 'Warm Sandstone', 'Chalk White']
  },
  {
    id: 'prod-004',
    title: 'LuminaBook Pro 16-inch M3 Ultra Workstation',
    brand: 'Apex Tech',
    description: 'Next-generation creators laptop with 16.2-inch Liquid Retina XDR display, 36GB unified memory, 1TB blazing NVMe storage, and whisper-quiet active cooling thermal architecture.',
    category: 'Electronics',
    price: 1899,
    originalPrice: 2099,
    discountPercent: 10,
    rating: 5.0,
    reviewCount: 2,
    inStock: true,
    inventoryCount: 14,
    imageUrl: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80'
    ],
    specs: [
      { name: 'Processor', value: '14-Core CPU, 30-Core GPU' },
      { name: 'Memory', value: '36GB Unified Fast RAM' },
      { name: 'Storage', value: '1TB PCIe 4.0 SSD' },
      { name: 'Display', value: '16.2-inch Mini-LED 120Hz ProMotion (1600 nits peak)' },
      { name: 'Battery', value: 'Up to 22 Hours Web Browsing' }
    ],
    tags: ['Laptop', 'Workstation', 'Flagship', 'Retina', 'High Performance'],
    featured: true,
    trending: true,
    badge: 'Top Rated'
  },
  {
    id: 'prod-005',
    title: 'HydraGlow Botanical Triple-Lipid Restorative Serum',
    brand: 'Vera Apothecary',
    description: 'Cold-pressed squalane, multi-molecular hyaluronic acid, and botanical ceramides that visibly plump, calm redness, and fortify the delicate moisture barrier in 7 days.',
    category: 'Beauty',
    price: 64,
    originalPrice: 80,
    discountPercent: 20,
    rating: 4.5,
    reviewCount: 2,
    inStock: true,
    inventoryCount: 65,
    imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1608248597359-25f082e6c51d?auto=format&fit=crop&w=800&q=80'
    ],
    specs: [
      { name: 'Key Actives', value: 'Hyaluronic Acid Complex, Phyto-Squalane, Ceramide NP' },
      { name: 'Skin Types', value: 'Dry, Sensitive, Combination & Dehydrated' },
      { name: 'Volume', value: '50 ml / 1.7 fl oz' },
      { name: 'Formulation', value: 'Fragrance-free, Vegan, Cruelty-free' }
    ],
    tags: ['Skincare', 'Clean Beauty', 'Hydration', 'Ceramides', 'Serum'],
    featured: false,
    trending: true,
    badge: 'Popular'
  },
  {
    id: 'prod-006',
    title: 'Nordic Minimalist Oak Writing Desk & Organizer',
    brand: 'Køben Studio',
    description: 'FSC-certified solid European white oak writing desk with hidden cable trough, tactile felt-lined drawer, and matte powder-coated steel leg frame.',
    category: 'Home',
    price: 440,
    originalPrice: 520,
    discountPercent: 15,
    rating: 4.5,
    reviewCount: 2,
    inStock: true,
    inventoryCount: 8,
    imageUrl: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80'
    ],
    specs: [
      { name: 'Dimensions', value: '120cm (W) x 60cm (D) x 75cm (H)' },
      { name: 'Wood Finish', value: 'Natural Clear Matte Polyurethane' },
      { name: 'Assembly', value: '15 Minutes (Tools Included)' },
      { name: 'Weight Capacity', value: '95 kg' }
    ],
    tags: ['Furniture', 'Home Office', 'Solid Oak', 'Minimalist', 'Work From Home'],
    featured: false,
    trending: false
  },
  {
    id: 'prod-007',
    title: 'Merino Wool Heavyweight Ribbed Cardigan',
    brand: 'Atelier Nord',
    description: 'Spun from 100% extra-fine Australian Merino wool with horn buttons, structured shawl collar, and relaxed dropped shoulder silhouette.',
    category: 'Fashion',
    price: 185,
    originalPrice: 220,
    discountPercent: 16,
    rating: 5.0,
    reviewCount: 1,
    inStock: true,
    inventoryCount: 22,
    imageUrl: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80'
    ],
    specs: [
      { name: 'Composition', value: '100% Extra-fine Merino Wool (7-gauge rib)' },
      { name: 'Care', value: 'Dry Clean or Hand Wash Cold, Dry Flat' },
      { name: 'Origin', value: 'Knitted in Portugal' }
    ],
    tags: ['Knitwear', 'Merino Wool', 'Luxury', 'Autumn Winter', 'Apparel'],
    featured: false,
    trending: true,
    colors: ['Oatmeal Melange', 'Deep Navy', 'Forest Moss'],
    sizes: ['S', 'M', 'L', 'XL']
  },
  {
    id: 'prod-008',
    title: '4K OLED Smart Cinema Monitor 32-inch 144Hz',
    brand: 'VividVision',
    description: 'Quantum Dot OLED panel delivering infinite contrast ratio, 0.03ms response time, 99% DCI-P3 color gamut, HDMI 2.1, and 90W USB-C Power Delivery.',
    category: 'Electronics',
    price: 899,
    originalPrice: 1049,
    discountPercent: 14,
    rating: 4.5,
    reviewCount: 2,
    inStock: true,
    inventoryCount: 11,
    imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=800&q=80'
    ],
    specs: [
      { name: 'Resolution', value: '3840 x 2160 UHD (4K)' },
      { name: 'Refresh Rate', value: '144Hz (Adaptive Sync / G-Sync)' },
      { name: 'Color Accuracy', value: 'Delta E < 1 factory calibrated' },
      { name: 'Ports', value: '2x HDMI 2.1, 1x DP 1.4, 1x USB-C (90W PD)' }
    ],
    tags: ['Monitor', 'OLED', 'Gaming', 'Creative Display', '4K'],
    featured: true,
    trending: false
  },
  {
    id: 'prod-009',
    title: 'Velvet Rose & Smoked Oud Eau De Parfum (100ml)',
    brand: 'Maison Noir',
    description: 'An intoxicating gender-neutral olfactory fragrance with Damascus rose top notes, smoky agarwood heart, and sensual amber praline base.',
    category: 'Beauty',
    price: 145,
    originalPrice: 175,
    discountPercent: 17,
    rating: 5.0,
    reviewCount: 1,
    inStock: true,
    inventoryCount: 28,
    imageUrl: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=800&q=80'
    ],
    specs: [
      { name: 'Fragrance Family', value: 'Warm Floral & Woody Amber' },
      { name: 'Concentration', value: 'Eau De Parfum (22% fragrance oil)' },
      { name: 'Size', value: '100ml / 3.4 oz spray' }
    ],
    tags: ['Fragrance', 'Perfume', 'Luxury', 'Unisex', 'Beauty'],
    featured: false,
    trending: true
  },
  {
    id: 'prod-010',
    title: 'Cast Iron Enameled Dutch Oven 6.5 Quart',
    brand: 'Fonte Kitchenware',
    description: 'Heavyweight enameled cast iron Dutch oven with self-basting condensation dots, ergonomic stainless steel knob, and superior heat distribution up to 500°F.',
    category: 'Home',
    price: 129,
    originalPrice: 160,
    discountPercent: 19,
    rating: 5.0,
    reviewCount: 2,
    inStock: true,
    inventoryCount: 33,
    imageUrl: 'https://images.unsplash.com/photo-1584990347449-3972a9e224e7?auto=format&fit=crop&w=800&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1584990347449-3972a9e224e7?auto=format&fit=crop&w=800&q=80'
    ],
    specs: [
      { name: 'Volume Capacity', value: '6.5 Quart (Serves 6-8)' },
      { name: 'Oven Safe', value: 'Up to 500°F (260°C)' },
      { name: 'Cooktop Compatibility', value: 'Gas, Electric, Induction, Ceramic' }
    ],
    tags: ['Cookware', 'Cast Iron', 'Kitchen', 'Dutch Oven', 'Baking'],
    featured: false,
    trending: false,
    colors: ['Cobalt Blue', 'Saffron Yellow', 'Midnight Charcoal']
  },
  {
    id: 'prod-011',
    title: 'Structured Canvas & Italian Vachetta Leather Tote',
    brand: 'Marconi Firenze',
    description: 'Durable 24oz organic cotton canvas tote bag with vegetable-tanned Italian leather straps, reinforced brass hardware, and dedicated padded 15" laptop sleeve.',
    category: 'Fashion',
    price: 195,
    originalPrice: 240,
    discountPercent: 18,
    rating: 5.0,
    reviewCount: 1,
    inStock: true,
    inventoryCount: 17,
    imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80'
    ],
    specs: [
      { name: 'Body', value: '24oz Heavy Duty Organic Cotton Canvas' },
      { name: 'Trim & Handles', value: 'Full-Grain Italian Vachetta Leather' },
      { name: 'Laptop Compartment', value: 'Fits up to 15.6-inch laptop' }
    ],
    tags: ['Bags', 'Leather', 'Work Tote', 'Canvas', 'Accessories'],
    featured: false,
    trending: false
  },
  {
    id: 'prod-012',
    title: 'Smart Ultrasonic Cool-Mist Humidifier & Diffuser',
    brand: 'AeroPure',
    description: 'Whisper-silent 4.5L top-fill cool-mist room humidifier with smart humidity sensor, auto shut-off, ambient warm night-light, and integrated essential oil tray.',
    category: 'Home',
    price: 69,
    originalPrice: 89,
    discountPercent: 22,
    rating: 4.5,
    reviewCount: 2,
    inStock: true,
    inventoryCount: 50,
    imageUrl: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80',
    galleryImages: [
      'https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80'
    ],
    specs: [
      { name: 'Tank Capacity', value: '4.5 Liters (Up to 36 Hours)' },
      { name: 'Noise Level', value: '< 24 dB (Sleep Quiet)' },
      { name: 'Room Coverage', value: 'Up to 450 sq. ft.' }
    ],
    tags: ['Wellness', 'Home', 'Humidifier', 'Smart Living', 'Air Quality'],
    featured: false,
    trending: false
  }
];

export const INITIAL_PRODUCTS: Product[] = BASE_PRODUCTS.map(product => {
  const agg = computeReviewAggregate(product.id, INITIAL_REVIEWS);
  return {
    ...product,
    rating: agg.reviewCount > 0 ? agg.averageRating : product.rating,
    reviewCount: agg.reviewCount
  };
});
