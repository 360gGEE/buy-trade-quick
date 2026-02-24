
import React from 'react';
import { Category, Product } from './types';

export const CATEGORY_ICONS: Record<Category, React.ReactNode> = {
  [Category.LANDED_PROPERTIES]: <i className="fas fa-home text-blue-600"></i>,
  [Category.MOBILE_PHONES]: <i className="fas fa-mobile-alt text-green-600"></i>,
  [Category.ELECTRONICS]: <i className="fas fa-laptop text-indigo-600"></i>,
  [Category.HOME_FURNITURE]: <i className="fas fa-couch text-amber-600"></i>,
  [Category.VEHICLES]: <i className="fas fa-car text-red-600"></i>,
  [Category.FASHION]: <i className="fas fa-tshirt text-pink-600"></i>,
  [Category.REPAIR_SERVICES]: <i className="fas fa-tools text-gray-600"></i>,
  [Category.JOBS]: <i className="fas fa-briefcase text-teal-600"></i>,
  [Category.BEAUTY_PERSONAL_CARE]: <i className="fas fa-sparkles text-purple-600"></i>,
  [Category.BABIES_KIDS]: <i className="fas fa-baby text-orange-600"></i>,
  [Category.WHOLESALE_FACTORY]: <i className="fas fa-industry text-gray-700"></i>,
};

import { Market } from './types';

export const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    title: '3 Bedroom Bungalow in Lekki',
    price: 45000000,
    currency: '₦',
    stock: 1,
    category: Category.LANDED_PROPERTIES,
    market: Market.NIGERIA,
    description: 'Beautiful modern bungalow with swimming pool.',
    image: 'https://picsum.photos/seed/house1/600/400',
    sellerId: 's1',
    location: 'Lekki, Lagos',
    createdAt: new Date().toISOString()
  },
  {
    id: '2',
    title: 'iPhone 15 Pro Max 256GB',
    price: 1850000,
    currency: '₦',
    stock: 12,
    category: Category.MOBILE_PHONES,
    market: Market.NIGERIA,
    description: 'Brand new, sealed. Global version.',
    image: 'https://picsum.photos/seed/phone1/600/400',
    sellerId: 's2',
    location: 'Ikeja, Lagos',
    createdAt: new Date().toISOString()
  },
  {
    id: '3',
    title: 'Toyota Camry 2022 XLE',
    price: 25000000,
    currency: '₦',
    stock: 3,
    category: Category.VEHICLES,
    market: Market.NIGERIA,
    description: 'Clean title, low mileage, direct Tokunbo.',
    image: 'https://picsum.photos/seed/car1/600/400',
    sellerId: 's1',
    location: 'Abuja, FCT',
    createdAt: new Date().toISOString()
  },
  {
    id: '4',
    title: 'Executive Office Assistant',
    price: 150000,
    currency: '₦',
    stock: 5,
    category: Category.JOBS,
    market: Market.NIGERIA,
    description: 'Looking for a skilled office assistant in Port Harcourt.',
    image: 'https://picsum.photos/seed/job1/600/400',
    sellerId: 's3',
    location: 'Port Harcourt, Rivers',
    createdAt: new Date().toISOString()
  },
  {
    id: 'int-1',
    title: 'Bulk iPhone 16 Pro Max - Factory Direct',
    price: 1100,
    currency: '$',
    stock: 500,
    category: Category.WHOLESALE_FACTORY,
    market: Market.CHINA,
    description: 'Direct from Shenzen factory. Minimum order 10 units.',
    image: 'https://picsum.photos/seed/factory1/600/400',
    sellerId: 's-china',
    location: 'Shenzhen, China',
    createdAt: new Date().toISOString()
  },
  {
    id: 'int-2',
    title: 'Luxury Villa in Palm Jumeirah',
    price: 5500000,
    currency: 'AED',
    stock: 1,
    category: Category.LANDED_PROPERTIES,
    market: Market.DUBAI,
    description: 'Exclusive waterfront villa with private beach access.',
    image: 'https://picsum.photos/seed/dubai1/600/400',
    sellerId: 's-dubai',
    location: 'Palm Jumeirah, Dubai',
    createdAt: new Date().toISOString()
  },
  {
    id: 'int-3',
    title: 'Ghanaian Kente Fabric - Wholesale',
    price: 1200,
    currency: 'GHS',
    stock: 100,
    category: Category.FASHION,
    market: Market.GHANA,
    description: 'Authentic hand-woven Kente fabric from Kumasi.',
    image: 'https://picsum.photos/seed/ghana1/600/400',
    sellerId: 's-ghana',
    location: 'Kumasi, Ghana',
    createdAt: new Date().toISOString()
  }
];
