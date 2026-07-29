import { loadEnvConfig } from '@next/env';
loadEnvConfig(process.cwd());

import mongoose from 'mongoose';
import User from '../lib/db/User';
import Product from '../lib/db/Product';
import Order from '../lib/db/Order';

async function seedOrders() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('MONGODB_URI environment variable is missing.');
    process.exit(1);
  }

  console.log('Connecting to database...');
  await mongoose.connect(mongoUri);

  // Clean existing orders
  console.log('Cleaning existing orders...');
  await Order.deleteMany({});

  // Get users
  const customer = await User.findOne({ email: 'customer@aurashop.com' });
  const admin = await User.findOne({ email: 'admin@aurashop.com' });

  if (!customer) {
    console.error('Customer user not found. Run `npm run seed` first.');
    process.exit(1);
  }

  // Get some products for order items
  const products = await Product.find({ isActive: true }).lean();
  if (products.length === 0) {
    console.error('No products found. Run `npm run seed` first.');
    process.exit(1);
  }

  const getProduct = (slug: string) => products.find((p: any) => p.slug === slug);

  const iphone = getProduct('iphone-15-pro-max') as any;
  const samsung = getProduct('samsung-galaxy-s24-ultra') as any;
  const macbook = getProduct('macbook-air-13-inch-m3') as any;
  const rogLaptop = getProduct('asus-rog-zephyrus-g14-2024') as any;
  const tee = getProduct('organic-cotton-crewneck-tee') as any;
  const dress = getProduct('floral-print-midi-wrap-dress') as any;
  const espresso = getProduct('aura-barista-espresso-machine') as any;
  const frenchPress = getProduct('double-wall-glass-french-press') as any;
  const msiKatana = getProduct('msi-katana-15') as any;
  const pixel = getProduct('google-pixel-8-pro') as any;
  const dellXps = getProduct('dell-xps-13-2024') as any;
  const dryFit = getProduct('performance-dry-fit-v-neck') as any;

  const customerAddress = {
    recipientName: 'John Doe',
    street: '123 Sweet Home St',
    city: 'Boston',
    state: 'MA',
    zipCode: '02108',
    country: 'USA',
    phone: '+1 555-0177',
  };

  const workAddress = {
    recipientName: 'John Doe',
    street: '456 Tech Park, Suite 200',
    city: 'Cambridge',
    state: 'MA',
    zipCode: '02139',
    country: 'USA',
    phone: '+1 555-0177',
  };

  // Helper to create dates in the past
  const daysAgo = (days: number) => {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d;
  };

  const hoursAgo = (hours: number) => {
    const d = new Date();
    d.setHours(d.getHours() - hours);
    return d;
  };

  console.log('Seeding orders...');

  const ordersList = [
    // ─── ORDER 1: Delivered (3 weeks ago) ───
    {
      userId: customer._id,
      email: 'customer@aurashop.com',
      items: [
        {
          productId: iphone._id,
          productName: 'iPhone 15 Pro Max',
          sku: 'IPH15PM-256GB-BLK',
          variantId: iphone.variants[0]._id,
          qty: 1,
          priceAtPurchase: 1199,
          vendorId: iphone.vendorId,
        },
        {
          productId: tee._id,
          productName: 'Organic Cotton Crewneck Tee',
          sku: 'TEE-ORG-BLK-M',
          variantId: tee.variants[1]._id,
          qty: 2,
          priceAtPurchase: 29,
          vendorId: tee.vendorId,
        },
      ],
      subtotal: 1257,
      discount: 125.70,
      tax: 90.50,
      shippingFee: 5.99,
      total: 1227.79,
      status: 'delivered',
      statusHistory: [
        { status: 'pending', changedAt: daysAgo(21), comment: 'Order placed by customer.' },
        { status: 'confirmed', changedAt: daysAgo(21), comment: 'Payment verified via Stripe.' },
        { status: 'shipped', changedAt: daysAgo(19), comment: 'Shipped via FedEx — Tracking #FX9283746501' },
        { status: 'delivered', changedAt: daysAgo(17), comment: 'Package delivered to front door.' },
      ],
      paymentInfo: {
        gateway: 'stripe',
        paymentIntentId: 'pi_3Nz8f2KX0kBv1nYf0abc1234',
        status: 'paid',
      },
      shippingAddress: customerAddress,
      couponCode: 'WELCOME10',
      createdAt: daysAgo(21),
      updatedAt: daysAgo(17),
    },

    // ─── ORDER 2: Shipped (5 days ago) ───
    {
      userId: customer._id,
      email: 'customer@aurashop.com',
      items: [
        {
          productId: macbook._id,
          productName: 'MacBook Air 13-inch M3',
          sku: 'MBA-M3-16G-512G',
          variantId: macbook.variants[1]._id,
          qty: 1,
          priceAtPurchase: 1499,
          vendorId: macbook.vendorId,
        },
      ],
      subtotal: 1499,
      discount: 0,
      tax: 119.92,
      shippingFee: 5.99,
      total: 1624.91,
      status: 'shipped',
      statusHistory: [
        { status: 'pending', changedAt: daysAgo(5), comment: 'Order placed by customer.' },
        { status: 'confirmed', changedAt: daysAgo(5), comment: 'Payment confirmed.' },
        { status: 'shipped', changedAt: daysAgo(3), comment: 'Shipped via UPS — Tracking #1Z999AA10123456784' },
      ],
      paymentInfo: {
        gateway: 'stripe',
        paymentIntentId: 'pi_3Nz9g3LY1cCw2oZg1xyz5678',
        status: 'paid',
      },
      shippingAddress: workAddress,
      couponCode: null,
      createdAt: daysAgo(5),
      updatedAt: daysAgo(3),
    },

    // ─── ORDER 3: Confirmed (2 days ago) ───
    {
      userId: customer._id,
      email: 'customer@aurashop.com',
      items: [
        {
          productId: espresso._id,
          productName: 'Aura Barista Espresso Machine',
          sku: 'COF-ESP-BLK',
          variantId: espresso.variants[1]._id,
          qty: 1,
          priceAtPurchase: 499,
          vendorId: espresso.vendorId,
        },
        {
          productId: frenchPress._id,
          productName: 'Double-Wall Glass French Press',
          sku: 'COF-FP-34OZ',
          variantId: frenchPress.variants[0]._id,
          qty: 2,
          priceAtPurchase: 39,
          vendorId: frenchPress.vendorId,
        },
      ],
      subtotal: 577,
      discount: 20,
      tax: 44.56,
      shippingFee: 5.99,
      total: 607.55,
      status: 'confirmed',
      statusHistory: [
        { status: 'pending', changedAt: daysAgo(2), comment: 'Order placed by customer.' },
        { status: 'confirmed', changedAt: daysAgo(2), comment: 'Payment confirmed. Preparing shipment.' },
      ],
      paymentInfo: {
        gateway: 'stripe',
        paymentIntentId: 'pi_3Nz0h4MZ2dDx3pAh2qrs9012',
        status: 'paid',
      },
      shippingAddress: customerAddress,
      couponCode: 'FLAT20',
      createdAt: daysAgo(2),
      updatedAt: daysAgo(2),
    },

    // ─── ORDER 4: Pending (just placed, 3 hours ago) ───
    {
      userId: customer._id,
      email: 'customer@aurashop.com',
      items: [
        {
          productId: rogLaptop._id,
          productName: 'ASUS ROG Zephyrus G14 (2024)',
          sku: 'ROG-G14-RTX4070-1TB',
          variantId: rogLaptop.variants[0]._id,
          qty: 1,
          priceAtPurchase: 1899,
          vendorId: rogLaptop.vendorId,
        },
      ],
      subtotal: 1899,
      discount: 0,
      tax: 151.92,
      shippingFee: 5.99,
      total: 2056.91,
      status: 'pending',
      statusHistory: [
        { status: 'pending', changedAt: hoursAgo(3), comment: 'Order placed. Awaiting payment confirmation.' },
      ],
      paymentInfo: {
        gateway: 'stripe',
        paymentIntentId: 'pi_3Nz1i5NA3eEy4qBi3tuv3456',
        status: 'paid',
      },
      shippingAddress: customerAddress,
      couponCode: null,
      createdAt: hoursAgo(3),
      updatedAt: hoursAgo(3),
    },

    // ─── ORDER 5: Cancelled (10 days ago) ───
    {
      userId: customer._id,
      email: 'customer@aurashop.com',
      items: [
        {
          productId: samsung._id,
          productName: 'Samsung Galaxy S24 Ultra',
          sku: 'S24U-512GB-GRY',
          variantId: samsung.variants[1]._id,
          qty: 1,
          priceAtPurchase: 1419,
          vendorId: samsung.vendorId,
        },
      ],
      subtotal: 1419,
      discount: 0,
      tax: 113.52,
      shippingFee: 5.99,
      total: 1538.51,
      status: 'cancelled',
      statusHistory: [
        { status: 'pending', changedAt: daysAgo(10), comment: 'Order placed by customer.' },
        { status: 'confirmed', changedAt: daysAgo(10), comment: 'Payment confirmed.' },
        { status: 'cancelled', changedAt: daysAgo(9), comment: 'Cancelled by customer — changed mind on color.' },
      ],
      paymentInfo: {
        gateway: 'stripe',
        paymentIntentId: 'pi_3Nz2j6OB4fFz5rCj4wxy7890',
        status: 'refunded',
      },
      shippingAddress: customerAddress,
      couponCode: null,
      createdAt: daysAgo(10),
      updatedAt: daysAgo(9),
    },

    // ─── ORDER 6: Delivered (6 weeks ago) — older order ───
    {
      userId: customer._id,
      email: 'customer@aurashop.com',
      items: [
        {
          productId: dress._id,
          productName: 'Floral Print Midi Wrap Dress',
          sku: 'DRS-FLR-MID-M',
          variantId: dress.variants[1]._id,
          qty: 1,
          priceAtPurchase: 69,
          vendorId: dress.vendorId,
        },
        {
          productId: dryFit._id,
          productName: 'Performance Dry-Fit V-Neck',
          sku: 'TEE-DRY-BLU-M',
          variantId: dryFit.variants[0]._id,
          qty: 3,
          priceAtPurchase: 34,
          vendorId: dryFit.vendorId,
        },
        {
          productId: pixel._id,
          productName: 'Google Pixel 8 Pro',
          sku: 'PIX8P-256GB-BLK',
          variantId: pixel.variants[1]._id,
          qty: 1,
          priceAtPurchase: 1059,
          vendorId: pixel.vendorId,
        },
      ],
      subtotal: 1230,
      discount: 123,
      tax: 88.56,
      shippingFee: 5.99,
      total: 1201.55,
      status: 'delivered',
      statusHistory: [
        { status: 'pending', changedAt: daysAgo(42), comment: 'Order placed by customer.' },
        { status: 'confirmed', changedAt: daysAgo(42), comment: 'Payment verified via Stripe.' },
        { status: 'shipped', changedAt: daysAgo(40), comment: 'Shipped via USPS — Tracking #9400111899223100034' },
        { status: 'delivered', changedAt: daysAgo(38), comment: 'Delivered. Signed by J. Doe.' },
      ],
      paymentInfo: {
        gateway: 'stripe',
        paymentIntentId: 'pi_3Nz3k7PC5gGa6sDk5zab1234',
        status: 'paid',
      },
      shippingAddress: customerAddress,
      couponCode: 'WELCOME10',
      createdAt: daysAgo(42),
      updatedAt: daysAgo(38),
    },

    // ─── ORDER 7: Delivered (2 months ago) ───
    {
      userId: customer._id,
      email: 'customer@aurashop.com',
      items: [
        {
          productId: msiKatana._id,
          productName: 'MSI Katana 15',
          sku: 'MSI-KAT-RTX4060',
          variantId: msiKatana.variants[0]._id,
          qty: 1,
          priceAtPurchase: 999,
          vendorId: msiKatana.vendorId,
        },
        {
          productId: dellXps._id,
          productName: 'Dell XPS 13 (2024)',
          sku: 'XPS13-CORE7-512',
          variantId: dellXps.variants[0]._id,
          qty: 1,
          priceAtPurchase: 1299,
          vendorId: dellXps.vendorId,
        },
      ],
      subtotal: 2298,
      discount: 344.70,
      tax: 156.26,
      shippingFee: 5.99,
      total: 2115.55,
      status: 'delivered',
      statusHistory: [
        { status: 'pending', changedAt: daysAgo(60), comment: 'Order placed by customer.' },
        { status: 'confirmed', changedAt: daysAgo(60), comment: 'Payment confirmed.' },
        { status: 'shipped', changedAt: daysAgo(58), comment: 'Shipped via FedEx Express — Tracking #FX7218394650' },
        { status: 'delivered', changedAt: daysAgo(56), comment: 'Package delivered.' },
      ],
      paymentInfo: {
        gateway: 'stripe',
        paymentIntentId: 'pi_3Nz4l8QD6hHb7tEl6Abc5678',
        status: 'paid',
      },
      shippingAddress: workAddress,
      couponCode: 'ELECTRO15',
      createdAt: daysAgo(60),
      updatedAt: daysAgo(56),
    },
  ];

  // Insert with timestamps preserved
  for (const order of ordersList) {
    const doc = new Order(order);
    doc.createdAt = order.createdAt;
    doc.updatedAt = order.updatedAt;
    await doc.save({ timestamps: false });
  }

  console.log(`${ordersList.length} orders seeded successfully!`);

  // Also seed a couple orders for the admin user
  const adminOrders = [
    {
      userId: admin?._id,
      email: 'admin@aurashop.com',
      items: [
        {
          productId: macbook._id,
          productName: 'MacBook Air 13-inch M3',
          sku: 'MBA-M3-16G-512G',
          variantId: macbook.variants[1]._id,
          qty: 2,
          priceAtPurchase: 1499,
          vendorId: macbook.vendorId,
        },
      ],
      subtotal: 2998,
      discount: 0,
      tax: 239.84,
      shippingFee: 5.99,
      total: 3243.83,
      status: 'delivered',
      statusHistory: [
        { status: 'pending', changedAt: daysAgo(30), comment: 'Bulk order for office.' },
        { status: 'confirmed', changedAt: daysAgo(30), comment: 'Payment confirmed.' },
        { status: 'shipped', changedAt: daysAgo(28), comment: 'Shipped.' },
        { status: 'delivered', changedAt: daysAgo(26), comment: 'Delivered to office.' },
      ],
      paymentInfo: { gateway: 'stripe', paymentIntentId: 'pi_admin001', status: 'paid' as const },
      shippingAddress: {
        recipientName: 'Admin Aura',
        street: '100 HQ Boulevard',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94103',
        country: 'USA',
        phone: '+1 555-0199',
      },
      couponCode: null,
      createdAt: daysAgo(30),
      updatedAt: daysAgo(26),
    },
  ];

  for (const order of adminOrders) {
    const doc = new Order(order);
    doc.createdAt = order.createdAt;
    doc.updatedAt = order.updatedAt;
    await doc.save({ timestamps: false });
  }

  console.log(`${adminOrders.length} admin orders seeded.`);
  console.log('Order seeding completed!');
  await mongoose.disconnect();
}

seedOrders().catch((err) => {
  console.error('Order seeding failed:', err);
  process.exit(1);
});
