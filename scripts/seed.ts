import { loadEnvConfig } from '@next/env';
// Load environment variables
loadEnvConfig(process.cwd());

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../lib/db/User';
import Category from '../lib/db/Category';
import Product from '../lib/db/Product';
import Coupon from '../lib/db/Coupon';
import SiteConfig from '../lib/db/SiteConfig';

async function seed() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error('MONGODB_URI environment variable is missing.');
    process.exit(1);
  }

  console.log('Connecting to database...');
  await mongoose.connect(mongoUri);

  // 1. Clean Database
  console.log('Cleaning existing database...');
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Product.deleteMany({}),
    Coupon.deleteMany({}),
    SiteConfig.deleteMany({})
  ]);

  // 2. Seed Users
  console.log('Seeding users (Admin, Vendor, Customer)...');
  const salt = await bcrypt.genSalt(10);
  const adminPassword = await bcrypt.hash('Admin@123', salt);
  const vendorPassword = await bcrypt.hash('Vendor@123', salt);
  const customerPassword = await bcrypt.hash('Customer@123', salt);

  const adminUser = await User.create({
    name: 'Admin Aura',
    email: 'admin@aurashop.com',
    password: adminPassword,
    role: 'admin',
    addresses: [
      {
        label: 'Office',
        recipientName: 'Admin Aura',
        street: '100 HQ Boulevard',
        city: 'San Francisco',
        state: 'CA',
        zipCode: '94103',
        country: 'USA',
        phone: '+1 555-0199',
        isDefault: true
      }
    ]
  });

  const vendorUser = await User.create({
    name: 'Tech Vendor',
    email: 'vendor@aurashop.com',
    password: vendorPassword,
    role: 'vendor',
    vendorStatus: 'approved',
    vendorDetails: {
      shopName: 'Aura Tech Store',
      description: 'Your premier source for smartphones and computers.',
      commissionRate: 8
    },
    addresses: [
      {
        label: 'Warehouse',
        recipientName: 'Aura Tech Store Logistics',
        street: '500 Logistics Way',
        city: 'Austin',
        state: 'TX',
        zipCode: '78701',
        country: 'USA',
        phone: '+1 555-0188',
        isDefault: true
      }
    ]
  });

  const customerUser = await User.create({
    name: 'John Doe',
    email: 'customer@aurashop.com',
    password: customerPassword,
    role: 'customer',
    addresses: [
      {
        label: 'Home',
        recipientName: 'John Doe',
        street: '123 Sweet Home St',
        city: 'Boston',
        state: 'MA',
        zipCode: '02108',
        country: 'USA',
        phone: '+1 555-0177',
        isDefault: true
      }
    ],
    wishlist: []
  });

  console.log('Users seeded successfully!');

  // 3. Seed Categories (Multi-level tree)
  console.log('Seeding categories...');

  // --- LEVEL 1 ---
  const catElectronics = await Category.create({
    name: 'Electronics',
    slug: 'electronics',
    parentId: null,
    ancestors: [],
    attributeSchema: []
  });

  const catFashion = await Category.create({
    name: 'Fashion',
    slug: 'fashion',
    parentId: null,
    ancestors: [],
    attributeSchema: []
  });

  const catHomeKitchen = await Category.create({
    name: 'Home & Kitchen',
    slug: 'home-kitchen',
    parentId: null,
    ancestors: [],
    attributeSchema: []
  });

  // --- LEVEL 2 ---
  // Electronics -> Mobiles
  const catMobiles = await Category.create({
    name: 'Mobiles',
    slug: 'mobiles',
    parentId: catElectronics._id,
    ancestors: [
      { _id: catElectronics._id, name: catElectronics.name, slug: catElectronics.slug }
    ],
    attributeSchema: [
      { name: 'Brand', type: 'text', required: true }
    ]
  });

  // Electronics -> Computers
  const catComputers = await Category.create({
    name: 'Computers',
    slug: 'computers',
    parentId: catElectronics._id,
    ancestors: [
      { _id: catElectronics._id, name: catElectronics.name, slug: catElectronics.slug }
    ],
    attributeSchema: [
      { name: 'Operating System', type: 'select', options: ['Windows 11', 'macOS', 'Linux'], required: true }
    ]
  });

  // Fashion -> Men's Clothing
  const catMensClothing = await Category.create({
    name: "Men's Clothing",
    slug: 'mens-clothing',
    parentId: catFashion._id,
    ancestors: [
      { _id: catFashion._id, name: catFashion.name, slug: catFashion.slug }
    ],
    attributeSchema: []
  });

  // Fashion -> Women's Clothing
  const catWomensClothing = await Category.create({
    name: "Women's Clothing",
    slug: 'womens-clothing',
    parentId: catFashion._id,
    ancestors: [
      { _id: catFashion._id, name: catFashion.name, slug: catFashion.slug }
    ],
    attributeSchema: []
  });

  // Home & Kitchen -> Kitchen Appliances
  const catKitchenAppliances = await Category.create({
    name: 'Kitchen Appliances',
    slug: 'kitchen-appliances',
    parentId: catHomeKitchen._id,
    ancestors: [
      { _id: catHomeKitchen._id, name: catHomeKitchen.name, slug: catHomeKitchen.slug }
    ],
    attributeSchema: []
  });

  // --- LEVEL 3 ---
  // Electronics -> Mobiles -> Smartphones
  const catSmartphones = await Category.create({
    name: 'Smartphones',
    slug: 'smartphones',
    parentId: catMobiles._id,
    ancestors: [
      { _id: catElectronics._id, name: catElectronics.name, slug: catElectronics.slug },
      { _id: catMobiles._id, name: catMobiles.name, slug: catMobiles.slug }
    ],
    attributeSchema: [
      { name: 'RAM', type: 'select', options: ['6GB', '8GB', '12GB', '16GB'], required: true },
      { name: 'Storage', type: 'select', options: ['128GB', '256GB', '512GB', '1TB'], required: true }
    ]
  });

  // Electronics -> Computers -> Laptops
  const catLaptops = await Category.create({
    name: 'Laptops',
    slug: 'laptops',
    parentId: catComputers._id,
    ancestors: [
      { _id: catElectronics._id, name: catElectronics.name, slug: catElectronics.slug },
      { _id: catComputers._id, name: catComputers.name, slug: catComputers.slug }
    ],
    attributeSchema: [
      { name: 'Processor', type: 'text', required: true },
      { name: 'RAM', type: 'select', options: ['8GB', '16GB', '32GB', '64GB'], required: true },
      { name: 'Storage', type: 'select', options: ['256GB', '512GB', '1TB', '2TB'], required: true }
    ]
  });

  // Fashion -> Men's Clothing -> T-Shirts
  const catTShirts = await Category.create({
    name: 'T-Shirts',
    slug: 't-shirts',
    parentId: catMensClothing._id,
    ancestors: [
      { _id: catFashion._id, name: catFashion.name, slug: catFashion.slug },
      { _id: catMensClothing._id, name: catMensClothing.name, slug: catMensClothing.slug }
    ],
    attributeSchema: [
      { name: 'Material', type: 'select', options: ['Cotton', 'Polyester', 'Tri-blend'], required: true }
    ]
  });

  // Fashion -> Women's Clothing -> Dresses
  const catDresses = await Category.create({
    name: 'Dresses',
    slug: 'dresses',
    parentId: catWomensClothing._id,
    ancestors: [
      { _id: catFashion._id, name: catFashion.name, slug: catFashion.slug },
      { _id: catWomensClothing._id, name: catWomensClothing.name, slug: catWomensClothing.slug }
    ],
    attributeSchema: [
      { name: 'Length', type: 'select', options: ['Mini', 'Midi', 'Maxi'], required: false }
    ]
  });

  // Home & Kitchen -> Kitchen Appliances -> Coffee Makers
  const catCoffeeMakers = await Category.create({
    name: 'Coffee Makers',
    slug: 'coffee-makers',
    parentId: catKitchenAppliances._id,
    ancestors: [
      { _id: catHomeKitchen._id, name: catHomeKitchen.name, slug: catHomeKitchen.slug },
      { _id: catKitchenAppliances._id, name: catKitchenAppliances.name, slug: catKitchenAppliances.slug }
    ],
    attributeSchema: [
      { name: 'Type', type: 'select', options: ['Espresso', 'Drip', 'French Press', 'Single Serve'], required: true }
    ]
  });

  // --- LEVEL 4 ---
  // Electronics -> Mobiles -> Smartphones -> 5G Phones
  const cat5GPhones = await Category.create({
    name: '5G Phones',
    slug: '5g-phones',
    parentId: catSmartphones._id,
    ancestors: [
      { _id: catElectronics._id, name: catElectronics.name, slug: catElectronics.slug },
      { _id: catMobiles._id, name: catMobiles.name, slug: catMobiles.slug },
      { _id: catSmartphones._id, name: catSmartphones.name, slug: catSmartphones.slug }
    ],
    attributeSchema: [
      { name: '5G Band Support', type: 'text', required: false }
    ]
  });

  // Electronics -> Computers -> Laptops -> Gaming Laptops
  const catGamingLaptops = await Category.create({
    name: 'Gaming Laptops',
    slug: 'gaming-laptops',
    parentId: catLaptops._id,
    ancestors: [
      { _id: catElectronics._id, name: catElectronics.name, slug: catElectronics.slug },
      { _id: catComputers._id, name: catComputers.name, slug: catComputers.slug },
      { _id: catLaptops._id, name: catLaptops.name, slug: catLaptops.slug }
    ],
    attributeSchema: [
      { name: 'Graphics Card', type: 'select', options: ['RTX 4060', 'RTX 4070', 'RTX 4080', 'RTX 4090'], required: true },
      { name: 'Refresh Rate', type: 'select', options: ['144Hz', '165Hz', '240Hz', '360Hz'], required: false }
    ]
  });

  console.log('Categories seeded successfully!');

  // 4. Seed Products
  console.log('Seeding products...');

  const productsList = [
    // --- SMARTPHONES / 5G PHONES (6 products) ---
    {
      name: 'iPhone 15 Pro Max',
      slug: 'iphone-15-pro-max',
      description: 'The iPhone 15 Pro Max features a titanium design, the groundbreaking A17 Pro chip, a customizable Action button, and a powerful 5x Telephoto camera.',
      categoryId: cat5GPhones._id,
      brand: 'Apple',
      images: [
        'https://images.macrumors.com/t/Hfe5EY62g1a3fqkUdEXJAIfpvr4=/1600x0/article-new/2026/02/iPhone-18-Pro-Deep-Red-Feature.jpg'
      ],
      variants: [
        {
          sku: 'IPH15PM-256GB-BLK',
          price: 1199,
          stock: 25,
          attributes: { RAM: '8GB', Storage: '256GB', Color: 'Black Titanium' },
          images: ['https://images.macrumors.com/t/Hfe5EY62g1a3fqkUdEXJAIfpvr4=/1600x0/article-new/2026/02/iPhone-18-Pro-Deep-Red-Feature.jpg']
        },
        {
          sku: 'IPH15PM-512GB-BLK',
          price: 1399,
          stock: 15,
          attributes: { RAM: '8GB', Storage: '512GB', Color: 'Black Titanium' },
          images: ['https://images.macrumors.com/t/Hfe5EY62g1a3fqkUdEXJAIfpvr4=/1600x0/article-new/2026/02/iPhone-18-Pro-Deep-Red-Feature.jpg']
        },
        {
          sku: 'IPH15PM-256GB-NAT',
          price: 1199,
          stock: 30,
          attributes: { RAM: '8GB', Storage: '256GB', Color: 'Natural Titanium' },
          images: ['https://images.macrumors.com/t/Hfe5EY62g1a3fqkUdEXJAIfpvr4=/1600x0/article-new/2026/02/iPhone-18-Pro-Deep-Red-Feature.jpg']
        }
      ],
      attributes: { Brand: 'Apple', '5G Band Support': 'Sub-6 GHz, mmWave' },
      tags: ['apple', 'iphone', '5g', 'ios', 'flagship'],
      ratingsAverage: 4.8,
      ratingsCount: 142,
      seo: {
        metaTitle: 'Buy iPhone 15 Pro Max - Best Price & Deals | AuraShop',
        metaDescription: 'Shop the iPhone 15 Pro Max with titanium finish and A17 Pro chip. Enjoy flexible variants, verified reviews, and fast shipping.',
        keywords: ['iPhone 15 Pro Max', 'Apple Titanium phone', '5G iOS smartphone']
      },
      vendorId: vendorUser._id
    },
    {
      name: 'Samsung Galaxy S24 Ultra',
      slug: 'samsung-galaxy-s24-ultra',
      description: 'Welcome to the era of mobile AI. With Galaxy S24 Ultra in your hands, you can unleash whole new levels of creativity, productivity and possibility.',
      categoryId: cat5GPhones._id,
      brand: 'Samsung',
      images: [
        'https://th.bing.com/th/id/OIP.CnDtdGNcqnBXMfvCyrRr3AHaHd?r=0&o=7rm=3&rs=1&pid=ImgDetMain&o=7&rm=3'
      ],
      variants: [
        {
          sku: 'S24U-256GB-GRY',
          price: 1299,
          stock: 20,
          attributes: { RAM: '12GB', Storage: '256GB', Color: 'Titanium Gray' },
          images: []
        },
        {
          sku: 'S24U-512GB-GRY',
          price: 1419,
          stock: 12,
          attributes: { RAM: '12GB', Storage: '512GB', Color: 'Titanium Gray' },
          images: []
        },
        {
          sku: 'S24U-512GB-BLK',
          price: 1419,
          stock: 10,
          attributes: { RAM: '12GB', Storage: '512GB', Color: 'Titanium Black' },
          images: []
        }
      ],
      attributes: { Brand: 'Samsung', '5G Band Support': 'All major global bands' },
      tags: ['samsung', 'galaxy', 's24', 'android', 'ai', '5g'],
      ratingsAverage: 4.7,
      ratingsCount: 88,
      seo: {
        metaTitle: 'Samsung Galaxy S24 Ultra with Galaxy AI | AuraShop',
        metaDescription: 'Get the Samsung Galaxy S24 Ultra featuring dynamic zoom cameras and full Galaxy AI support. Buy now at AuraShop.',
        keywords: ['Galaxy S24 Ultra', 'Samsung AI', 'Android flagship']
      },
      vendorId: vendorUser._id
    },
    {
      name: 'Google Pixel 8 Pro',
      slug: 'google-pixel-8-pro',
      description: 'The all-pro phone engineered by Google. It has the Google Tensor G3 chip, advanced AI features, and the best Pixel Camera yet.',
      categoryId: catSmartphones._id,
      brand: 'Google',
      images: [
        'https://cdn.zmobiles.pk/uploads/2026/06/google-pixel-8-pro-IR1uqkXI.webp'
      ],
      variants: [
        {
          sku: 'PIX8P-128GB-BLU',
          price: 999,
          stock: 15,
          attributes: { RAM: '12GB', Storage: '128GB', Color: 'Bay Blue' },
          images: []
        },
        {
          sku: 'PIX8P-256GB-BLK',
          price: 1059,
          stock: 18,
          attributes: { RAM: '12GB', Storage: '256GB', Color: 'Obsidian Black' },
          images: []
        }
      ],
      attributes: { Brand: 'Google' },
      tags: ['google', 'pixel', 'android', 'camera'],
      ratingsAverage: 4.5,
      ratingsCount: 65,
      seo: {
        metaTitle: 'Google Pixel 8 Pro - Pure Android & Magic Eraser',
        metaDescription: 'Explore the Google Pixel 8 Pro. Featuring standard Android, Google Tensor G3, and supreme computational photography.',
        keywords: ['Pixel 8 Pro', 'Google Phone', 'Magic Eraser']
      },
      vendorId: vendorUser._id
    },
    {
      name: 'OnePlus 12',
      slug: 'oneplus-12',
      description: 'OnePlus 12 is a masterpiece of design and hardware. Features Snapdragon 8 Gen 3, 4th Gen Hasselblad Camera for Mobile, and ultra-fast 100W charging.',
      categoryId: catSmartphones._id,
      brand: 'OnePlus',
      images: [
        'https://cdn.images.express.co.uk/img/dynamic/59/590x/secondary/OnePlus-12-5177453.jpg?r=1706021578735'
      ],
      variants: [
        {
          sku: 'OP12-256GB-GRN',
          price: 799,
          stock: 14,
          attributes: { RAM: '12GB', Storage: '256GB', Color: 'Flowy Emerald' },
          images: []
        },
        {
          sku: 'OP12-512GB-BLK',
          price: 899,
          stock: 9,
          attributes: { RAM: '16GB', Storage: '512GB', Color: 'Silky Black' },
          images: []
        }
      ],
      attributes: { Brand: 'OnePlus' },
      tags: ['oneplus', 'android', 'fast-charging'],
      ratingsAverage: 4.6,
      ratingsCount: 40,
      seo: {
        metaTitle: 'OnePlus 12 - Flowy Emerald & 100W Charging',
        metaDescription: 'Check out the new OnePlus 12. Fast charging, flagship performance, and Hasselblad tuning.',
        keywords: ['OnePlus 12', '100W Charge', 'Hasselblad Camera']
      },
      vendorId: vendorUser._id
    },
    {
      name: 'Xiaomi 14 Ultra',
      slug: 'xiaomi-14-ultra',
      description: 'Co-engineered with Leica. Reimagined quad-camera system with a 1-inch main sensor and stepless variable aperture.',
      categoryId: catSmartphones._id,
      brand: 'Xiaomi',
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQgGQmGL_Nx0qlvOhdT00CiBEOa134vytaiR8JFRm96Tw&s=10'
      ],
      variants: [
        {
          sku: 'XIA14U-512GB-WHT',
          price: 1099,
          stock: 8,
          attributes: { RAM: '16GB', Storage: '512GB', Color: 'White Leather' },
          images: []
        }
      ],
      attributes: { Brand: 'Xiaomi' },
      tags: ['xiaomi', 'leica', 'photography'],
      ratingsAverage: 4.4,
      ratingsCount: 15,
      seo: {
        metaTitle: 'Xiaomi 14 Ultra Leica Camera Phone',
        metaDescription: 'Shop the Xiaomi 14 Ultra with its revolutionary Leica lens system and Snapdragon chip.',
        keywords: ['Xiaomi 14 Ultra', 'Leica Phone']
      },
      vendorId: adminUser._id // Admin-managed product
    },
    {
      name: 'Samsung Galaxy A55 5G',
      slug: 'samsung-galaxy-a55-5g',
      description: 'Awesome is for everyone. Galaxy A55 5G delivers stunning photos, a sleek design, and multi-day battery life at an affordable price.',
      categoryId: cat5GPhones._id,
      brand: 'Samsung',
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8Gu6H-glc7DiEywMJtEIeNCRkEBxyvDA7MCDr3pR8Ag&s=10'
      ],
      variants: [
        {
          sku: 'SAMA55-128GB-BLU',
          price: 449,
          stock: 45,
          attributes: { RAM: '8GB', Storage: '128GB', Color: 'Awesome Ice Blue' },
          images: []
        }
      ],
      attributes: { Brand: 'Samsung', '5G Band Support': 'Sub-6 GHz' },
      tags: ['samsung', 'galaxy', 'a55', 'budget', '5g'],
      ratingsAverage: 4.3,
      ratingsCount: 34,
      seo: {
        metaTitle: 'Samsung Galaxy A55 5G - Affordable Performance',
        metaDescription: 'Shop the Samsung Galaxy A55 5G, featuring high performance and an awesome screen without the flagship cost.',
        keywords: ['Galaxy A55', 'Samsung Budget 5G', 'Affordable phone']
      },
      vendorId: vendorUser._id
    },

    // --- GAMING LAPTOPS (6 products) ---
    {
      name: 'ASUS ROG Zephyrus G14 (2024)',
      slug: 'asus-rog-zephyrus-g14-2024',
      description: 'The ASUS ROG Zephyrus G14 is an ultraportable gaming beast. Featuring an OLED display, AMD Ryzen 9 processor, and NVIDIA RTX 4070 graphics.',
      categoryId: catGamingLaptops._id,
      brand: 'ASUS',
      images: [
        '/images/products/gaming_laptop.png'
      ],
      variants: [
        {
          sku: 'ROG-G14-RTX4070-1TB',
          price: 1899,
          stock: 12,
          attributes: { RAM: '16GB', Storage: '1TB', 'Graphics Card': 'RTX 4070', 'Refresh Rate': '120Hz' },
          images: []
        },
        {
          sku: 'ROG-G14-RTX4070-2TB',
          price: 2099,
          stock: 6,
          attributes: { RAM: '32GB', Storage: '2TB', 'Graphics Card': 'RTX 4070', 'Refresh Rate': '120Hz' },
          images: []
        }
      ],
      attributes: { 'Operating System': 'Windows 11', Processor: 'AMD Ryzen 9 8945HS' },
      tags: ['asus', 'rog', 'gaming', 'laptop', 'oled'],
      ratingsAverage: 4.7,
      ratingsCount: 52,
      seo: {
        metaTitle: 'ASUS ROG Zephyrus G14 OLED Gaming Laptop',
        metaDescription: 'Find specs and prices for the ASUS ROG Zephyrus G14 (2024). Stunning OLED display meets powerful RTX graphics.',
        keywords: ['ROG Zephyrus G14', 'Zephyrus 2024', 'OLED Gaming laptop']
      },
      vendorId: vendorUser._id
    },
    {
      name: 'Lenovo Legion Pro 5i',
      slug: 'lenovo-legion-pro-5i',
      description: 'Get an edge with the Lenovo Legion Pro 5i. Driven by 14th Gen Intel Core processors and RTX 4060 graphics, this laptop handles any game effortlessly.',
      categoryId: catGamingLaptops._id,
      brand: 'Lenovo',
      images: [
        '/images/products/gaming_laptop.png'
      ],
      variants: [
        {
          sku: 'LEG-PRO5-RTX4060',
          price: 1349,
          stock: 18,
          attributes: { RAM: '16GB', Storage: '512GB', 'Graphics Card': 'RTX 4060', 'Refresh Rate': '165Hz' },
          images: []
        },
        {
          sku: 'LEG-PRO5-RTX4070',
          price: 1549,
          stock: 10,
          attributes: { RAM: '32GB', Storage: '1TB', 'Graphics Card': 'RTX 4070', 'Refresh Rate': '240Hz' },
          images: []
        }
      ],
      attributes: { 'Operating System': 'Windows 11', Processor: 'Intel Core i7-14700HX' },
      tags: ['lenovo', 'legion', 'gaming', 'rtx-4070'],
      ratingsAverage: 4.6,
      ratingsCount: 39,
      seo: {
        metaTitle: 'Lenovo Legion Pro 5i Gaming Laptop | AuraShop',
        metaDescription: 'Experience raw gaming power with Lenovo Legion Pro 5i. 240Hz screen options available.',
        keywords: ['Lenovo Legion Pro 5', 'Intel i7 gaming laptop']
      },
      vendorId: vendorUser._id
    },
    {
      name: 'Razer Blade 16 (2024)',
      slug: 'razer-blade-16-2024',
      description: 'The Razer Blade 16 features the world’s first 16” QHD+ 240Hz OLED display. Loaded with the Intel Core i9-14900HX processor and RTX 4080.',
      categoryId: catGamingLaptops._id,
      brand: 'Razer',
      images: [
        '/images/products/gaming_laptop.png'
      ],
      variants: [
        {
          sku: 'BLADE16-RTX4080-1TB',
          price: 2999,
          stock: 5,
          attributes: { RAM: '32GB', Storage: '1TB', 'Graphics Card': 'RTX 4080', 'Refresh Rate': '240Hz' },
          images: []
        },
        {
          sku: 'BLADE16-RTX4090-2TB',
          price: 3899,
          stock: 3,
          attributes: { RAM: '64GB', Storage: '2TB', 'Graphics Card': 'RTX 4090', 'Refresh Rate': '240Hz' },
          images: []
        }
      ],
      attributes: { 'Operating System': 'Windows 11', Processor: 'Intel Core i9-14900HX' },
      tags: ['razer', 'blade', 'premium-gaming', 'rtx-4090'],
      ratingsAverage: 4.9,
      ratingsCount: 14,
      seo: {
        metaTitle: 'Razer Blade 16 OLED 240Hz Gaming Laptop',
        metaDescription: 'Unrivaled premium gaming: Razer Blade 16 with Core i9 and RTX 4090. Secure yours today.',
        keywords: ['Razer Blade 16', 'RTX 4090 laptop', 'OLED 240Hz laptop']
      },
      vendorId: vendorUser._id
    },
    {
      name: 'MSI Katana 15',
      slug: 'msi-katana-15',
      description: 'Protect your honor and defeat the enemy. Awaken your inner power and inherit the will of the Dragon with the Katana 15.',
      categoryId: catGamingLaptops._id,
      brand: 'MSI',
      images: [
        '/images/products/gaming_laptop.png'
      ],
      variants: [
        {
          sku: 'MSI-KAT-RTX4060',
          price: 999,
          stock: 22,
          attributes: { RAM: '16GB', Storage: '1TB', 'Graphics Card': 'RTX 4060', 'Refresh Rate': '144Hz' },
          images: []
        }
      ],
      attributes: { 'Operating System': 'Windows 11', Processor: 'Intel Core i7-13620H' },
      tags: ['msi', 'katana', 'gaming', 'budget-gaming'],
      ratingsAverage: 4.2,
      ratingsCount: 47,
      seo: {
        metaTitle: 'MSI Katana 15 RTX 4060 Laptop under $1000',
        metaDescription: 'Shop the entry-level gaming champion, MSI Katana 15 with full ray tracing capabilities.',
        keywords: ['MSI Katana 15', 'Budget RTX 4060 laptop']
      },
      vendorId: vendorUser._id
    },
    {
      name: 'Acer Predator Helios 16',
      slug: 'acer-predator-helios-16',
      description: 'Light up your screen and show off your gaming skills. Advanced cooling, high-end Intel HX processors, and a gorgeous IPS display.',
      categoryId: catGamingLaptops._id,
      brand: 'Acer',
      images: [
        '/images/products/gaming_laptop.png'
      ],
      variants: [
        {
          sku: 'PRED-H16-RTX4070',
          price: 1649,
          stock: 12,
          attributes: { RAM: '16GB', Storage: '1TB', 'Graphics Card': 'RTX 4070', 'Refresh Rate': '240Hz' },
          images: []
        }
      ],
      attributes: { 'Operating System': 'Windows 11', Processor: 'Intel Core i7-13700HX' },
      tags: ['acer', 'predator', 'helios', 'gaming'],
      ratingsAverage: 4.5,
      ratingsCount: 29,
      seo: {
        metaTitle: 'Acer Predator Helios 16 QHD Gaming Laptop',
        metaDescription: 'Shop the Acer Predator Helios 16 featuring outstanding cooling and high refresh rates.',
        keywords: ['Acer Predator Helios 16', 'Predator Laptop']
      },
      vendorId: vendorUser._id
    },
    {
      name: 'HP Omen 16',
      slug: 'hp-omen-16',
      description: 'Go beyond raw performance. The HP Omen 16 lets you play your best from anywhere with smart power optimizations.',
      categoryId: catGamingLaptops._id,
      brand: 'HP',
      images: [
        '/images/products/gaming_laptop.png'
      ],
      variants: [
        {
          sku: 'HP-OMEN-RTX4060',
          price: 1199,
          stock: 15,
          attributes: { RAM: '16GB', Storage: '512GB', 'Graphics Card': 'RTX 4060', 'Refresh Rate': '144Hz' },
          images: []
        }
      ],
      attributes: { 'Operating System': 'Windows 11', Processor: 'AMD Ryzen 7 7840HS' },
      tags: ['hp', 'omen', 'gaming', 'amd'],
      ratingsAverage: 4.3,
      ratingsCount: 22,
      seo: {
        metaTitle: 'HP Omen 16 Ryzen Gaming Laptop',
        metaDescription: 'Unlock elite performance with the HP Omen 16 gaming laptop. Dual fan airflow keeps operations cool.',
        keywords: ['HP Omen 16', 'Ryzen gaming notebook']
      },
      vendorId: adminUser._id
    },

    // --- LAPTOPS / GENERAL COMPUTERS (6 products) ---
    {
      name: 'MacBook Air 13-inch M3',
      slug: 'macbook-air-13-inch-m3',
      description: 'The MacBook Air with M3 chip is superportable, thin, and lightning fast. Supports up to two external displays with laptop lid closed.',
      categoryId: catLaptops._id,
      brand: 'Apple',
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSToan2RBt7BvvfhWgpVSVeDNW-_zDRr_4dKvaOzNYQzQ&s=10'
      ],
      variants: [
        {
          sku: 'MBA-M3-8G-256G',
          price: 1099,
          stock: 30,
          attributes: { RAM: '8GB', Storage: '256GB' },
          images: []
        },
        {
          sku: 'MBA-M3-16G-512G',
          price: 1499,
          stock: 20,
          attributes: { RAM: '16GB', Storage: '512GB' },
          images: []
        }
      ],
      attributes: { 'Operating System': 'macOS', Processor: 'Apple M3 (8-core CPU, 10-core GPU)' },
      tags: ['apple', 'macbook', 'air', 'm3', 'thin-and-light'],
      ratingsAverage: 4.8,
      ratingsCount: 95,
      seo: {
        metaTitle: 'MacBook Air M3 13-inch Laptop | AuraShop',
        metaDescription: 'Purchase the MacBook Air M3 13-inch with unmatched battery life and silent, fanless operation.',
        keywords: ['MacBook Air M3', 'Apple Laptop', 'M3 Chip Air']
      },
      vendorId: vendorUser._id
    },
    {
      name: 'Dell XPS 13 (2024)',
      slug: 'dell-xps-13-2024',
      description: 'Dell’s iconic XPS 13 features a seamless keyboard, capacitive touch function row, and an optional touch OLED screen.',
      categoryId: catLaptops._id,
      brand: 'Dell',
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSndKS0y_qkB88rMLLkNyaAg9ntBCe1xXlkVhbRsjcHyw&s=10'
      ],
      variants: [
        {
          sku: 'XPS13-CORE7-512',
          price: 1299,
          stock: 14,
          attributes: { RAM: '16GB', Storage: '512GB' },
          images: []
        },
        {
          sku: 'XPS13-CORE7-1TB-OLED',
          price: 1699,
          stock: 8,
          attributes: { RAM: '32GB', Storage: '1TB' },
          images: []
        }
      ],
      attributes: { 'Operating System': 'Windows 11', Processor: 'Intel Core Ultra 7 155H' },
      tags: ['dell', 'xps', 'ultrabook', 'premium'],
      ratingsAverage: 4.4,
      ratingsCount: 31,
      seo: {
        metaTitle: 'Dell XPS 13 Ultrabook - 2024 Model | AuraShop',
        metaDescription: 'Check out the high-end Dell XPS 13 laptop. Experience borderless InfinityEdge visuals.',
        keywords: ['Dell XPS 13', 'Intel Core Ultra laptop', 'Premium ultrabook']
      },
      vendorId: vendorUser._id
    },
    {
      name: 'MacBook Pro 14-inch M3 Pro',
      slug: 'macbook-pro-14-inch-m3-pro',
      description: 'For creative professionals. The MacBook Pro featuring the M3 Pro chip delivers extreme performance and beautiful Liquid Retina XDR screen.',
      categoryId: catLaptops._id,
      brand: 'Apple',
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSW_A8RK3qP9JSeJj4MHgrP1xRRiK_mW3Kv-5vgZwBdbJq1Z7hLotOfH4Qx&s=10'
      ],
      variants: [
        {
          sku: 'MBP14-M3P-18G-512G',
          price: 1999,
          stock: 15,
          attributes: { RAM: '18GB', Storage: '512GB' },
          images: []
        },
        {
          sku: 'MBP14-M3P-36G-1TB',
          price: 2399,
          stock: 8,
          attributes: { RAM: '36GB', Storage: '1TB' },
          images: []
        }
      ],
      attributes: { 'Operating System': 'macOS', Processor: 'Apple M3 Pro (11-core CPU, 14-core GPU)' },
      tags: ['apple', 'macbook-pro', 'm3-pro', 'retina-display'],
      ratingsAverage: 4.8,
      ratingsCount: 42,
      seo: {
        metaTitle: 'MacBook Pro 14-inch M3 Pro | AuraShop',
        metaDescription: 'Shop the professional standard: Apple MacBook Pro 14" with Liquid Retina XDR.',
        keywords: ['MacBook Pro 14', 'M3 Pro Laptop', 'Liquid Retina XDR']
      },
      vendorId: vendorUser._id
    },
    {
      name: 'Lenovo ThinkPad X1 Carbon Gen 12',
      slug: 'lenovo-thinkpad-x1-carbon-gen-12',
      description: 'The ultimate enterprise ultrabook. Lightweight carbon-fiber chassis, comfortable keyboard, and robust security integrations.',
      categoryId: catLaptops._id,
      brand: 'Lenovo',
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSzjNuHugQdd7teiirDDNTIKP4j3vWM3sburUZMU7HO3w&s=10'
      ],
      variants: [
        {
          sku: 'TP-X1C12-16-512',
          price: 1599,
          stock: 25,
          attributes: { RAM: '16GB', Storage: '512GB' },
          images: []
        },
        {
          sku: 'TP-X1C12-32-1TB',
          price: 1899,
          stock: 15,
          attributes: { RAM: '32GB', Storage: '1TB' },
          images: []
        }
      ],
      attributes: { 'Operating System': 'Windows 11', Processor: 'Intel Core Ultra 7 165U' },
      tags: ['lenovo', 'thinkpad', 'x1-carbon', 'business'],
      ratingsAverage: 4.6,
      ratingsCount: 19,
      seo: {
        metaTitle: 'Lenovo ThinkPad X1 Carbon Gen 12 | AuraShop',
        metaDescription: 'Explore the legendary ThinkPad X1 Carbon. Carbon fiber durability and secure Intel vPro management.',
        keywords: ['ThinkPad X1 Carbon', 'Business Ultrabook', 'Lenovo ThinkPad']
      },
      vendorId: vendorUser._id
    },
    {
      name: 'ASUS Zenbook 14 OLED',
      slug: 'asus-zenbook-14-oled',
      description: 'Go the extra mile with the remarkably sleek Zenbook 14 OLED. Immersive screen, premium aluminum build, and long battery life.',
      categoryId: catLaptops._id,
      brand: 'ASUS',
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTmIs4Bfk9XPpJ18OR6r5_3Sr-KZ3JlWtsCLiPLEfwz7g&s=10'
      ],
      variants: [
        {
          sku: 'ZEN-14-OLED-512',
          price: 799,
          stock: 30,
          attributes: { RAM: '8GB', Storage: '256GB' }, // Note mapping check
          images: []
        },
        {
          sku: 'ZEN-14-OLED-1TB',
          price: 999,
          stock: 20,
          attributes: { RAM: '16GB', Storage: '512GB' },
          images: []
        }
      ],
      attributes: { 'Operating System': 'Windows 11', Processor: 'AMD Ryzen 7 7730U' },
      tags: ['asus', 'zenbook', 'oled', 'thin'],
      ratingsAverage: 4.5,
      ratingsCount: 51,
      seo: {
        metaTitle: 'ASUS Zenbook 14 OLED Budget Laptop',
        metaDescription: 'Get premium OLED screens under $1000 with the ASUS Zenbook 14. Lightweight design.',
        keywords: ['ASUS Zenbook 14', 'OLED ultrabook']
      },
      vendorId: vendorUser._id
    },
    {
      name: 'Microsoft Surface Laptop 6',
      slug: 'microsoft-surface-laptop-6',
      description: 'Sleek, powerful, and ready for work. PixelSense touchscreen and premium touchpads offer superior control.',
      categoryId: catLaptops._id,
      brand: 'Microsoft',
      images: [
        'https://m.media-amazon.com/images/I/51l1Dvj-5fL._SL1200_.jpg'
      ],
      variants: [
        {
          sku: 'MS-SURF6-16-512',
          price: 1199,
          stock: 12,
          attributes: { RAM: '16GB', Storage: '512GB' },
          images: []
        }
      ],
      attributes: { 'Operating System': 'Windows 11', Processor: 'Intel Core Ultra 5 135U' },
      tags: ['microsoft', 'surface', 'touchscreen'],
      ratingsAverage: 4.3,
      ratingsCount: 8,
      seo: {
        metaTitle: 'Microsoft Surface Laptop 6 touchscreen | AuraShop',
        metaDescription: 'Shop the Surface Laptop 6 with responsive touchscreen and signature Alcantara palm rest.',
        keywords: ['Surface Laptop 6', 'Microsoft Touchscreen']
      },
      vendorId: adminUser._id
    },

    // --- FASHION / MEN'S T-SHIRTS (6 products) ---
    {
      name: 'Organic Cotton Crewneck Tee',
      slug: 'organic-cotton-crewneck-tee',
      description: 'An everyday classic crafted from 100% GOTS-certified organic cotton. Breathable, durable, and extremely soft.',
      categoryId: catTShirts._id,
      brand: 'AuraThreads',
      images: [
        'https://www.carbontree.com/cdn/shop/files/477.jpg?v=1782990663&width=1000'
      ],
      variants: [
        {
          sku: 'TEE-ORG-BLK-S',
          price: 29,
          stock: 100,
          attributes: { Color: 'Black', Size: 'S', Material: 'Cotton' },
          images: ['https://www.carbontree.com/cdn/shop/files/477.jpg?v=1782990663&width=1000']
        },
        {
          sku: 'TEE-ORG-BLK-M',
          price: 29,
          stock: 120,
          attributes: { Color: 'Black', Size: 'M', Material: 'Cotton' },
          images: ['https://www.carbontree.com/cdn/shop/files/477.jpg?v=1782990663&width=1000']
        },
        {
          sku: 'TEE-ORG-BLK-L',
          price: 29,
          stock: 90,
          attributes: { Color: 'Black', Size: 'L', Material: 'Cotton' },
          images: ['https://www.carbontree.com/cdn/shop/files/477.jpg?v=1782990663&width=1000']
        },
        {
          sku: 'TEE-ORG-WHT-M',
          price: 29,
          stock: 150,
          attributes: { Color: 'White', Size: 'M', Material: 'Cotton' },
          images: ['https://www.carbontree.com/cdn/shop/files/477.jpg?v=1782990663&width=1000']
        }
      ],
      attributes: {},
      tags: ['fashion', 't-shirt', 'organic', 'basics'],
      ratingsAverage: 4.6,
      ratingsCount: 220,
      seo: {
        metaTitle: 'Organic Cotton Crewneck T-Shirt - Men | AuraShop',
        metaDescription: 'Shop GOTS organic cotton t-shirts in classic fit. Black, white and navy colors available.',
        keywords: ['organic cotton t-shirt', 'men black t-shirt', 'crewneck tee']
      },
      vendorId: adminUser._id
    },
    {
      name: 'Performance Dry-Fit V-Neck',
      slug: 'performance-dry-fit-v-neck',
      description: 'Stay dry and comfortable during workouts with this lightweight, moisture-wicking v-neck shirt.',
      categoryId: catTShirts._id,
      brand: 'AuraSports',
      images: [
        'https://thebanyantee.com/cdn/shop/products/greymelange3_680c6a61-9ee5-4f8b-8cd4-2c967b455863.jpg?v=1712223167&width=990'
      ],
      variants: [
        {
          sku: 'TEE-DRY-BLU-M',
          price: 34,
          stock: 80,
          attributes: { Color: 'Blue', Size: 'M', Material: 'Polyester' },
          images: []
        },
        {
          sku: 'TEE-DRY-BLU-L',
          price: 34,
          stock: 75,
          attributes: { Color: 'Blue', Size: 'L', Material: 'Polyester' },
          images: []
        }
      ],
      attributes: {},
      tags: ['athletic', 'dry-fit', 'sports', 't-shirt'],
      ratingsAverage: 4.3,
      ratingsCount: 88,
      seo: {
        metaTitle: 'Dry Fit Performance Gym T-Shirt V-Neck',
        metaDescription: 'Buy dry-fit performance workout clothes for men. Free shipping available.',
        keywords: ['dry fit v neck', 'gym shirts', 'workout apparel']
      },
      vendorId: adminUser._id
    },
    {
      name: 'Tri-Blend Premium Heather Tee',
      slug: 'tri-blend-premium-heather-tee',
      description: 'The softest shirt in your closet. Our special tri-blend fabric resists shrinking and keeps its shape.',
      categoryId: catTShirts._id,
      brand: 'AuraThreads',
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS8XvuHarX2ctwb10ZC1gmrlE3BWa7zvoJeg8LKZODo_g&s=10'
      ],
      variants: [
        {
          sku: 'TEE-TRI-GRY-M',
          price: 25,
          stock: 140,
          attributes: { Color: 'Heather Gray', Size: 'M', Material: 'Tri-blend' },
          images: []
        }
      ],
      attributes: {},
      tags: ['soft', 'basics', 'casual', 't-shirt'],
      ratingsAverage: 4.7,
      ratingsCount: 110,
      seo: {
        metaTitle: 'Tri-Blend Heather T-Shirt | AuraShop',
        metaDescription: 'Buy comfortable premium tri-blend t-shirts. Soft feel, durable construction.',
        keywords: ['tri blend t-shirt', 'heather grey shirt']
      },
      vendorId: adminUser._id
    },

    // --- FASHION / WOMEN'S DRESSES (3 products) ---
    {
      name: 'Floral Print Midi Wrap Dress',
      slug: 'floral-print-midi-wrap-dress',
      description: 'Effortlessly elegant. This wrap dress features a flattering v-neck, adjustable tie waist, and a beautiful floral design.',
      categoryId: catDresses._id,
      brand: 'LuminaStyle',
      images: [
        '/images/products/dress.png'
      ],
      variants: [
        {
          sku: 'DRS-FLR-MID-S',
          price: 69,
          stock: 45,
          attributes: { Color: 'Red Floral', Size: 'S', Length: 'Midi' },
          images: []
        },
        {
          sku: 'DRS-FLR-MID-M',
          price: 69,
          stock: 50,
          attributes: { Color: 'Red Floral', Size: 'M', Length: 'Midi' },
          images: []
        }
      ],
      attributes: {},
      tags: ['dress', 'floral', 'wrap-dress', 'women', 'summer'],
      ratingsAverage: 4.5,
      ratingsCount: 76,
      seo: {
        metaTitle: 'Floral Wrap Midi Dress for Women | AuraShop',
        metaDescription: 'Shop our top-selling midi wrap dress with floral patterns. Lightweight and breathable for summer.',
        keywords: ['floral wrap dress', 'midi dress', 'summer wrap dress']
      },
      vendorId: adminUser._id
    },
    {
      name: 'Classic Velvet Slip Mini Dress',
      slug: 'classic-velvet-slip-mini-dress',
      description: 'A stunning mini dress cut from premium soft velvet. Features delicate adjustable straps.',
      categoryId: catDresses._id,
      brand: 'LuminaStyle',
      images: [
        '/images/products/dress.png'
      ],
      variants: [
        {
          sku: 'DRS-VELV-MIN-XS',
          price: 59,
          stock: 20,
          attributes: { Color: 'Emerald Green', Size: 'XS', Length: 'Mini' },
          images: []
        },
        {
          sku: 'DRS-VELV-MIN-S',
          price: 59,
          stock: 30,
          attributes: { Color: 'Emerald Green', Size: 'S', Length: 'Mini' },
          images: []
        }
      ],
      attributes: {},
      tags: ['velvet', 'mini-dress', 'party', 'women'],
      ratingsAverage: 4.4,
      ratingsCount: 38,
      seo: {
        metaTitle: 'Green Velvet Mini Slip Dress',
        metaDescription: 'Stunning emerald green velvet slip dress. Perfect for cocktail parties and evening wear.',
        keywords: ['velvet mini dress', 'slip dress', 'green party dress']
      },
      vendorId: adminUser._id
    },
    {
      name: 'Bohemian Tiered Maxi Dress',
      slug: 'bohemian-tiered-maxi-dress',
      description: 'Flowing tiered layers and beautiful lace paneling. Perfect for beach vacations and casual outings.',
      categoryId: catDresses._id,
      brand: 'LuminaStyle',
      images: [
        '/images/products/dress.png'
      ],
      variants: [
        {
          sku: 'DRS-BOHO-MAX-M',
          price: 89,
          stock: 25,
          attributes: { Color: 'Beige', Size: 'M', Length: 'Maxi' },
          images: []
        }
      ],
      attributes: {},
      tags: ['boho', 'maxi-dress', 'vacation', 'tiered-dress'],
      ratingsAverage: 4.6,
      ratingsCount: 42,
      seo: {
        metaTitle: 'Boho Tiered Maxi Dress | AuraShop',
        metaDescription: 'Shop cotton boho tiered maxi dress. Relaxed fit, breathable, free-flowing styling.',
        keywords: ['boho maxi dress', 'tiered beach dress']
      },
      vendorId: adminUser._id
    },

    // --- HOME & KITCHEN / COFFEE MAKERS (6 products) ---
    {
      name: 'Aura Barista Espresso Machine',
      slug: 'aura-barista-espresso-machine',
      description: 'Experience authentic espresso at home. Features 15-bar Italian pump, built-in steam wand for milk texturing, and PID temperature control.',
      categoryId: catCoffeeMakers._id,
      brand: 'AuraKitchen',
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSC_CX2MIm5EvcpLI0mZUcFlaMX6ZFn7caFGx2YOqvi-w&s'
      ],
      variants: [
        {
          sku: 'COF-ESP-SS',
          price: 499,
          stock: 15,
          attributes: { Color: 'Stainless Steel', Type: 'Espresso' },
          images: []
        },
        {
          sku: 'COF-ESP-BLK',
          price: 499,
          stock: 10,
          attributes: { Color: 'Matte Black', Type: 'Espresso' },
          images: []
        }
      ],
      attributes: {},
      tags: ['kitchen', 'appliance', 'coffee', 'espresso', 'barista'],
      ratingsAverage: 4.7,
      ratingsCount: 94,
      seo: {
        metaTitle: 'Aura Barista Home Espresso Machine | AuraShop',
        metaDescription: 'Brew commercial-grade lattes and cappuccinos at home. Built-in frother and precise thermal control.',
        keywords: ['espresso machine', 'home espresso', 'milk frother wand']
      },
      vendorId: adminUser._id
    },
    {
      name: 'Programmable Drip Coffee Maker',
      slug: 'programmable-drip-coffee-maker',
      description: 'Wake up to fresh coffee. Features a 12-cup glass carafe, 24-hour program start, brew strength control, and auto-shutoff safety features.',
      categoryId: catCoffeeMakers._id,
      brand: 'AuraKitchen',
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR7wq7SI5L8UZ36m9M3UsSHOYTMLeqXjE-pr8eAfzxGiw&s'
      ],
      variants: [
        {
          sku: 'COF-DRP-12C',
          price: 79,
          stock: 50,
          attributes: { Color: 'Black & Silver', Type: 'Drip' },
          images: []
        }
      ],
      attributes: {},
      tags: ['coffee', 'drip-coffee', 'programmable', 'kitchen'],
      ratingsAverage: 4.4,
      ratingsCount: 156,
      seo: {
        metaTitle: '12-Cup Programmable Coffee Maker | AuraShop',
        metaDescription: 'Find affordable drip coffee makers at AuraShop. 24-hour advance brew programming.',
        keywords: ['drip coffee maker', '12 cup coffee maker', 'programmable coffee machine']
      },
      vendorId: adminUser._id
    },
    {
      name: 'Double-Wall Glass French Press',
      slug: 'double-wall-glass-french-press',
      description: 'Keeps your coffee hot while remaining cool to touch. Features premium stainless steel 4-level filtration system.',
      categoryId: catCoffeeMakers._id,
      brand: 'AuraKitchen',
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTMxzAhdfcK7ZtQZyIN_rBsgDGf-lPJMpluWRrsoJT6Bw&s=10'
      ],
      variants: [
        {
          sku: 'COF-FP-34OZ',
          price: 39,
          stock: 60,
          attributes: { Color: 'Clear', Type: 'French Press' },
          images: []
        }
      ],
      attributes: {},
      tags: ['coffee', 'french-press', 'glass-press'],
      ratingsAverage: 4.5,
      ratingsCount: 68,
      seo: {
        metaTitle: 'Double Wall Insulated Glass French Press',
        metaDescription: 'Purchase double wall insulated French presses. Fine mesh filter blocks sediments.',
        keywords: ['French press', 'glass coffee press']
      },
      vendorId: adminUser._id
    },
    {
      name: 'Single Serve Capsule Brewer',
      slug: 'single-serve-capsule-brewer',
      description: 'Quick and convenient. Brews multiple sizes (6oz, 8oz, 10oz) in under a minute. Compatible with standard coffee pods.',
      categoryId: catCoffeeMakers._id,
      brand: 'AuraKitchen',
      images: [
        'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQGzMpW3zrB_hRO8FhDkEe4_6fdDzWQWOKPrJrqfsZbHREZcHZvfZZMNdE8&s=10'
      ],
      variants: [
        {
          sku: 'COF-POD-GRY',
          price: 99,
          stock: 35,
          attributes: { Color: 'Charcoal Gray', Type: 'Single Serve' },
          images: []
        }
      ],
      attributes: {},
      tags: ['pod-coffee', 'capsule-brewer', 'single-serve'],
      ratingsAverage: 4.1,
      ratingsCount: 45,
      seo: {
        metaTitle: 'Single Serve Pod Coffee Maker',
        metaDescription: 'Shop capsule brewers for quick morning coffees. Small footprint fits any counter space.',
        keywords: ['pod coffee maker', 'capsule coffee machine']
      },
      vendorId: adminUser._id
    }
  ];

  await Product.create(productsList);
  console.log(`${productsList.length} products seeded successfully!`);

  // 5. Seed Coupons
  console.log('Seeding coupons...');
  const couponsList = [
    {
      code: 'WELCOME10',
      type: 'percentage',
      value: 10,
      minCartValue: 50,
      categoryRestrictions: [],
      isActive: true,
      expiryDate: new Date('2030-12-31')
    },
    {
      code: 'FLAT20',
      type: 'flat',
      value: 20,
      minCartValue: 100,
      categoryRestrictions: [],
      isActive: true,
      expiryDate: new Date('2030-12-31')
    },
    {
      code: 'ELECTRO15',
      type: 'percentage',
      value: 15,
      minCartValue: 200,
      categoryRestrictions: [catElectronics._id],
      isActive: true,
      expiryDate: new Date('2030-12-31')
    }
  ];

  await Coupon.create(couponsList);
  console.log('Coupons seeded successfully!');

  // 6. Seed Site Configuration
  console.log('Seeding site configuration...');
  await SiteConfig.create({
    key: 'global_config',
    siteName: 'AuraShop',
    logo: '/images/products/coffee_maker.png',
    currency: 'USD',
    taxRate: 8, // 8% standard tax
    shippingZones: [
      {
        name: 'Standard US shipping',
        zipCodes: ['*'],
        shippingFee: 5.99
      },
      {
        name: 'Expedited NY/CA shipping',
        zipCodes: ['10*', '90*'],
        shippingFee: 12.99
      }
    ],
    stripePublicKey: 'pk_test_51Pabcdefghijklmnopqrstuvwxyz1234567890',
    stripeSecretKey: 'sk_test_51Pabcdefghijklmnopqrstuvwxyz1234567890'
  });

  console.log('Site configuration seeded successfully!');
  console.log('Database seeding completed successfully!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
