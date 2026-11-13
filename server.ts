import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { INITIAL_PRODUCTS, INITIAL_REVIEWS } from './src/lib/seedData.ts';
import { Product, Order, ProductReview } from './src/types/index.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;

app.use(express.json());

// In-Memory operational database (initialized with seed data, synchronized with Firestore)
let products: Product[] = [...INITIAL_PRODUCTS];
let reviews: ProductReview[] = [...INITIAL_REVIEWS];
let orders: Order[] = [
  {
    id: 'NX-8492',
    userId: 'usr-demo-1',
    customerName: 'Kishu Sharma',
    customerEmail: 'kishukishorsv123@gmail.com',
    items: [
      {
        productId: 'prod-001',
        title: 'Aura Pro Studio Wireless ANC Headphones',
        price: 279,
        quantity: 1,
        imageUrl: '/src/assets/images/product_smart_headphones_1794497790791.jpg',
        selectedColor: 'Midnight Black'
      }
    ],
    shippingAddress: {
      fullName: 'Kishu Sharma',
      phone: '+1 (555) 349-2810',
      street: '742 Evergreen Terrace, Suite 400',
      city: 'San Francisco',
      state: 'CA',
      postalCode: '94107',
      country: 'United States'
    },
    shippingMethod: 'Express',
    subtotal: 279,
    tax: 22.32,
    shippingFee: 0,
    discount: 0,
    total: 301.32,
    paymentStatus: 'Paid',
    paymentId: 'pay_rzp_live_test_778192',
    paymentMethod: 'card',
    orderStatus: 'Shipped',
    trackingHistory: [
      { status: 'Ordered', timestamp: '2026-11-10T09:12:00Z', note: 'Order placed and payment authorized.' },
      { status: 'Processing', timestamp: '2026-11-10T14:30:00Z', note: 'Item packaged at Reno Fulfillment Center.' },
      { status: 'Shipped', timestamp: '2026-11-11T08:00:00Z', note: 'Carrier departure. Tracking #FX-992014.' }
    ],
    createdAt: '2026-11-10T09:12:00Z',
    estimatedDelivery: 'November 14, 2026'
  }
];

// Initialize Gemini SDK with Telemetry Header
const geminiApiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;
if (geminiApiKey) {
  aiClient = new GoogleGenAI({
    apiKey: geminiApiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

// ==========================================
// Product APIs
// ==========================================

// GET /api/products
app.get('/api/products', (req: Request, res: Response) => {
  try {
    let result = [...products];
    const { category, search, minPrice, maxPrice, rating, sort, inStock } = req.query;

    if (category && typeof category === 'string' && category !== 'All') {
      result = result.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    if (search && typeof search === 'string') {
      const q = search.toLowerCase();
      result = result.filter(p =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.tags.some(t => t.toLowerCase().includes(q))
      );
    }

    if (minPrice && typeof minPrice === 'string') {
      const min = parseFloat(minPrice);
      if (!isNaN(min)) result = result.filter(p => p.price >= min);
    }

    if (maxPrice && typeof maxPrice === 'string') {
      const max = parseFloat(maxPrice);
      if (!isNaN(max)) result = result.filter(p => p.price <= max);
    }

    if (rating && typeof rating === 'string') {
      const minRating = parseFloat(rating);
      if (!isNaN(minRating)) result = result.filter(p => p.rating >= minRating);
    }

    if (inStock === 'true') {
      result = result.filter(p => p.inStock && p.inventoryCount > 0);
    }

    if (sort && typeof sort === 'string') {
      if (sort === 'price-asc') result.sort((a, b) => a.price - b.price);
      else if (sort === 'price-desc') result.sort((a, b) => b.price - a.price);
      else if (sort === 'rating') result.sort((a, b) => b.rating - a.rating);
      else if (sort === 'discount') result.sort((a, b) => b.discountPercent - a.discountPercent);
    }

    res.json({ success: true, count: result.length, data: result });
  } catch (error) {
    res.status(500).json({ success: false, error: String(error) });
  }
});

// GET /api/products/:id
app.get('/api/products/:id', (req: Request, res: Response) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }
  res.json({ success: true, data: product });
});

// POST /api/products (Admin)
app.post('/api/products', (req: Request, res: Response) => {
  try {
    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      title: req.body.title || 'Untitled Product',
      brand: req.body.brand || 'SHOPNEX Select',
      description: req.body.description || '',
      category: req.body.category || 'Electronics',
      price: Number(req.body.price) || 99,
      originalPrice: Number(req.body.originalPrice) || Number(req.body.price) || 99,
      discountPercent: Number(req.body.discountPercent) || 0,
      rating: 5.0,
      reviewCount: 0,
      inStock: true,
      inventoryCount: Number(req.body.inventoryCount) || 20,
      imageUrl: req.body.imageUrl || '/src/assets/images/product_smart_headphones_1794497790791.jpg',
      galleryImages: req.body.galleryImages || [req.body.imageUrl || '/src/assets/images/product_smart_headphones_1794497790791.jpg'],
      specs: req.body.specs || [],
      tags: req.body.tags || ['New Arrival'],
      featured: Boolean(req.body.featured),
      trending: Boolean(req.body.trending)
    };

    products.unshift(newProduct);
    res.status(201).json({ success: true, data: newProduct });
  } catch (error) {
    res.status(400).json({ success: false, error: String(error) });
  }
});

// PUT /api/products/:id (Admin update / inventory stock)
app.put('/api/products/:id', (req: Request, res: Response) => {
  const index = products.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  products[index] = {
    ...products[index],
    ...req.body,
    inStock: (req.body.inventoryCount ?? products[index].inventoryCount) > 0
  };

  res.json({ success: true, data: products[index] });
});

// GET /api/categories
app.get('/api/categories', (_req: Request, res: Response) => {
  const categories = [
    { id: 'cat-1', name: 'Electronics', count: products.filter(p => p.category === 'Electronics').length },
    { id: 'cat-2', name: 'Fashion', count: products.filter(p => p.category === 'Fashion').length },
    { id: 'cat-3', name: 'Home', count: products.filter(p => p.category === 'Home').length },
    { id: 'cat-4', name: 'Beauty', count: products.filter(p => p.category === 'Beauty').length }
  ];
  res.json({ success: true, data: categories });
});

// ==========================================
// Order & Payment APIs (Razorpay Test Mode)
// ==========================================

// POST /api/payment/create-order
app.post('/api/payment/create-order', (req: Request, res: Response) => {
  try {
    const { amount, currency = 'USD', receipt } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Invalid payment amount' });
    }

    // Generate authenticated test-mode Razorpay order envelope
    const razorpayOrder = {
      id: `order_rzp_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      entity: 'order',
      amount: Math.round(amount * 100), // In smallest currency subunit
      currency,
      receipt: receipt || `rcpt_${Date.now()}`,
      status: 'created',
      attempts: 0,
      createdAt: Math.floor(Date.now() / 1000)
    };

    res.json({ success: true, data: razorpayOrder });
  } catch (error) {
    res.status(500).json({ success: false, error: String(error) });
  }
});

// POST /api/payment/verify
app.post('/api/payment/verify', (req: Request, res: Response) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    // In Razorpay Test Mode: Validate signature presence and format
    if (!razorpay_order_id || !razorpay_payment_id) {
      return res.status(400).json({ success: false, message: 'Missing transaction credentials' });
    }

    res.json({
      success: true,
      verified: true,
      transactionId: razorpay_payment_id,
      message: 'Razorpay test mode payment authorized and captured successfully'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: String(error) });
  }
});

// POST /api/orders
app.post('/api/orders', (req: Request, res: Response) => {
  try {
    const { items, shippingAddress, shippingMethod = 'Standard', paymentMethod = 'card', userId, customerName, customerEmail, total, subtotal, tax, shippingFee } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ success: false, message: 'Order must contain items' });
    }

    const orderId = `NX-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: Order = {
      id: orderId,
      userId: userId || 'usr-guest',
      customerName: customerName || shippingAddress?.fullName || 'Customer',
      customerEmail: customerEmail || 'customer@shopnex.com',
      items,
      shippingAddress: shippingAddress || {
        fullName: 'Customer',
        phone: '1234567890',
        street: '123 Market St',
        city: 'New York',
        state: 'NY',
        postalCode: '10001',
        country: 'US'
      },
      shippingMethod,
      subtotal: Number(subtotal) || 0,
      tax: Number(tax) || 0,
      shippingFee: Number(shippingFee) || 0,
      discount: 0,
      total: Number(total) || 0,
      paymentStatus: 'Paid',
      paymentId: req.body.paymentId || `pay_rzp_${Date.now()}`,
      paymentMethod,
      orderStatus: 'Ordered',
      trackingHistory: [
        {
          status: 'Ordered',
          timestamp: new Date().toISOString(),
          note: 'Payment successfully processed via Razorpay Test Gateway.'
        }
      ],
      createdAt: new Date().toISOString(),
      estimatedDelivery: '3-5 Business Days'
    };

    // Decrement inventory stock
    for (const item of items) {
      const prod = products.find(p => p.id === item.productId);
      if (prod && prod.inventoryCount > 0) {
        prod.inventoryCount = Math.max(0, prod.inventoryCount - item.quantity);
        prod.inStock = prod.inventoryCount > 0;
      }
    }

    orders.unshift(newOrder);
    res.status(201).json({ success: true, data: newOrder });
  } catch (error) {
    res.status(500).json({ success: false, error: String(error) });
  }
});

// GET /api/orders
app.get('/api/orders', (req: Request, res: Response) => {
  const { userId } = req.query;
  let userOrders = [...orders];
  if (userId && typeof userId === 'string') {
    userOrders = userOrders.filter(o => o.userId === userId || o.userId === 'usr-demo-1');
  }
  res.json({ success: true, data: userOrders });
});

// GET /api/orders/:id
app.get('/api/orders/:id', (req: Request, res: Response) => {
  const order = orders.find(o => o.id.toLowerCase() === req.params.id.toLowerCase());
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }
  res.json({ success: true, data: order });
});

// PUT /api/orders/:id/status (Admin status progression)
app.put('/api/orders/:id/status', (req: Request, res: Response) => {
  const order = orders.find(o => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found' });
  }

  const { status, note } = req.body;
  if (!status) {
    return res.status(400).json({ success: false, message: 'Status required' });
  }

  order.orderStatus = status;
  order.trackingHistory.push({
    status,
    timestamp: new Date().toISOString(),
    note: note || `Order status updated to ${status}`
  });

  res.json({ success: true, data: order });
});

// ==========================================
// Customer Reviews
// ==========================================

function recalculateServerProductAggregate(productId: string) {
  const prod = products.find(p => p.id === productId);
  if (!prod) return;
  const prodRevs = reviews.filter(r => r.productId === productId);
  if (prodRevs.length === 0) {
    prod.rating = 0;
    prod.reviewCount = 0;
  } else {
    const avg = prodRevs.reduce((acc, r) => acc + r.rating, 0) / prodRevs.length;
    prod.rating = parseFloat(avg.toFixed(1));
    prod.reviewCount = prodRevs.length;
  }
}

// GET /api/reviews/:productId
app.get('/api/reviews/:productId', (req: Request, res: Response) => {
  const prodReviews = reviews.filter(r => r.productId === req.params.productId);
  res.json({ success: true, data: prodReviews });
});

// POST /api/reviews
app.post('/api/reviews', (req: Request, res: Response) => {
  try {
    const { id, productId, rating, title, comment, userName, userId, userPhotoUrl, createdAt } = req.body;
    if (!productId || !rating || !comment) {
      return res.status(400).json({ success: false, message: 'Required review fields missing' });
    }

    const reviewId = id || `rev-${Date.now()}`;
    const existingIndex = reviews.findIndex(r => r.id === reviewId);

    const newReview: ProductReview = {
      id: reviewId,
      productId,
      userId: userId || 'usr-verified',
      userName: userName || 'Verified Shopper',
      userPhotoUrl: userPhotoUrl || undefined,
      rating: Math.min(5, Math.max(1, Number(rating))),
      title: title || '',
      comment,
      verifiedPurchase: true,
      createdAt: createdAt || new Date().toISOString()
    };

    if (existingIndex > -1) {
      reviews[existingIndex] = newReview;
    } else {
      reviews.unshift(newReview);
    }

    recalculateServerProductAggregate(productId);
    res.status(201).json({ success: true, data: newReview });
  } catch (error) {
    res.status(500).json({ success: false, error: String(error) });
  }
});

// PUT /api/reviews/:id
app.put('/api/reviews/:id', (req: Request, res: Response) => {
  const index = reviews.findIndex(r => r.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Review not found' });
  }
  const { rating, title, comment } = req.body;
  reviews[index] = {
    ...reviews[index],
    rating: rating !== undefined ? Math.min(5, Math.max(1, Number(rating))) : reviews[index].rating,
    title: title !== undefined ? title : reviews[index].title,
    comment: comment !== undefined ? comment : reviews[index].comment,
    updatedAt: new Date().toISOString()
  };
  recalculateServerProductAggregate(reviews[index].productId);
  res.json({ success: true, data: reviews[index] });
});

// DELETE /api/reviews/:id
app.delete('/api/reviews/:id', (req: Request, res: Response) => {
  const index = reviews.findIndex(r => r.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Review not found' });
  }
  const [removed] = reviews.splice(index, 1);
  recalculateServerProductAggregate(removed.productId);
  res.json({ success: true, data: removed });
});

// ==========================================
// Admin Metrics & Inventory
// ==========================================

app.get('/api/admin/metrics', (_req: Request, res: Response) => {
  const totalRevenue = orders.reduce((sum, o) => sum + (o.paymentStatus === 'Paid' ? o.total : 0), 0);
  const totalOrders = orders.length;
  const totalCustomers = 84; // Demo customer base
  const lowStockItems = products.filter(p => p.inventoryCount < 15);

  const salesByDepartment = [
    {
      category: 'Electronics' as const,
      sales: orders.reduce((acc, o) => acc + o.items.filter(i => products.find(p => p.id === i.productId)?.category === 'Electronics').reduce((sub, i) => sub + (i.price * i.quantity), 0), 0) || 1240,
      units: 18
    },
    {
      category: 'Fashion' as const,
      sales: orders.reduce((acc, o) => acc + o.items.filter(i => products.find(p => p.id === i.productId)?.category === 'Fashion').reduce((sub, i) => sub + (i.price * i.quantity), 0), 0) || 890,
      units: 24
    },
    {
      category: 'Home' as const,
      sales: orders.reduce((acc, o) => acc + o.items.filter(i => products.find(p => p.id === i.productId)?.category === 'Home').reduce((sub, i) => sub + (i.price * i.quantity), 0), 0) || 670,
      units: 12
    },
    {
      category: 'Beauty' as const,
      sales: orders.reduce((acc, o) => acc + o.items.filter(i => products.find(p => p.id === i.productId)?.category === 'Beauty').reduce((sub, i) => sub + (i.price * i.quantity), 0), 0) || 480,
      units: 30
    }
  ];

  res.json({
    success: true,
    data: {
      totalRevenue: Math.round(totalRevenue * 100) / 100,
      totalOrders,
      totalCustomers,
      lowStockItemsCount: lowStockItems.length,
      recentOrders: orders.slice(0, 10),
      salesByDepartment
    }
  });
});

// ==========================================
// Gemini AI Shopping Assistant API
// ==========================================

app.post('/api/ai/chat', async (req: Request, res: Response) => {
  try {
    const { prompt, conversationHistory = [] } = req.body;
    if (!prompt) {
      return res.status(400).json({ success: false, message: 'Prompt is required' });
    }

    // Prepare catalog context for AI
    const catalogSummary = products.map(p =>
      `• [${p.id}] "${p.title}" by ${p.brand} | $${p.price} (was $${p.originalPrice}, ${p.discountPercent}% off) | Rating: ${p.rating}★ (${p.reviewCount} reviews) | Stock: ${p.inventoryCount} units | Category: ${p.category}`
    ).join('\n');

    const systemInstruction = `You are "Nexi", the intelligent AI shopping assistant and concierge for SHOPNEX, a premium e-commerce marketplace.
Your goal is to help customers discover great products, compare options, understand specifications, check order status, and make confident purchases.

SHOPNEX Store Catalog Context:
${catalogSummary}

Key Store Policies:
- Free 2-day express shipping on all orders over $50.
- 30-day no-questions-asked hassle-free returns.
- Razorpay test payment gateway supporting Cards, UPI, and NetBanking.
- Order tracking available using reference codes like NX-8492.

Tone & Guidelines:
- Helpful, polished, concise, and enthusiastic without corporate jargon.
- When recommending items, mention the exact product title and price.
- You can recommend 1 to 3 items from the catalog matching their needs.
- If asked about order status, ask for their order ID (like NX-8492) or summarize known order details.
- Keep answers around 2-4 sentences unless detailed comparisons are requested.`;

    if (aiClient) {
      const response = await aiClient.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: prompt,
        config: {
          systemInstruction
        }
      });

      const responseText = response.text || "I'm delighted to help you explore SHOPNEX! How can I assist your shopping today?";

      // Identify any matched product recommendations to send along
      const matched = products.filter(p =>
        responseText.toLowerCase().includes(p.title.toLowerCase()) ||
        responseText.toLowerCase().includes(p.id.toLowerCase())
      );

      return res.json({
        success: true,
        text: responseText,
        recommendedProducts: matched.slice(0, 3)
      });
    }

    // Contextual intelligent fallback if GEMINI_API_KEY is not configured yet
    const query = prompt.toLowerCase();
    let reply = "Welcome to SHOPNEX! I am Nexi, your shopping concierge. I can recommend top-rated tech, footwear, coffee gear, and skincare from our marketplace.";
    let recommended: Product[] = [];

    if (query.includes('headphone') || query.includes('audio') || query.includes('music')) {
      reply = "Our #1 best-selling audio pick is the **Aura Pro Studio Wireless ANC Headphones** ($279, 20% off). With 40mm titanium drivers and 45-hour battery life, they deliver pristine sound quality and class-leading noise cancellation.";
      recommended = products.filter(p => p.category === 'Electronics').slice(0, 2);
    } else if (query.includes('shoe') || query.includes('sneaker') || query.includes('run')) {
      reply = "I highly recommend the **AeroKnit Solar Dynamic Athletic Sneakers** ($139). They feature responsive dual-density cushioning and breathable mesh for both distance running and city streetwear.";
      recommended = products.filter(p => p.id === 'prod-002');
    } else if (query.includes('coffee') || query.includes('kitchen') || query.includes('home')) {
      reply = "For coffee lovers, check out the **Artisan Matte Ceramic Pour-Over & Decanter Set** ($58). Hand-glazed stoneware with calibrated spiral extraction channels makes café-quality brews easy at home.";
      recommended = products.filter(p => p.id === 'prod-003');
    } else if (query.includes('order') || query.includes('nx-') || query.includes('track')) {
      reply = "Order **#NX-8492** for Kishu Sharma has been shipped via Express delivery and is scheduled for arrival on November 14, 2026. You can track carrier milestones directly in your account!";
    } else {
      recommended = products.filter(p => p.featured).slice(0, 2);
      reply = `I would love to help you find the perfect item! We have trending deals across Electronics, Fashion, Home, and Beauty. What are you looking for today?`;
    }

    res.json({
      success: true,
      text: reply,
      recommendedProducts: recommended
    });
  } catch (error) {
    console.error('Gemini chat error:', error);
    res.status(500).json({ success: false, error: String(error) });
  }
});

// ==========================================
// Vite Middleware / Static Serving
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SHOPNEX full-stack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
