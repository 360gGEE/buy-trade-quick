
export enum Category {
  LANDED_PROPERTIES = 'Landed Properties',
  MOBILE_PHONES = 'Mobile Phones & Tablets',
  ELECTRONICS = 'Gadgets & Electronics',
  HOME_FURNITURE = 'Home Furnitures',
  VEHICLES = 'Vehicles',
  FASHION = 'Fashion',
  REPAIR_SERVICES = 'Repair Services',
  JOBS = 'Jobs',
  BEAUTY_PERSONAL_CARE = 'Beauty & Personal Care',
  BABIES_KIDS = 'Babies & Kids',
  WHOLESALE_FACTORY = 'Wholesale & Factory'
}

export enum Market {
  NIGERIA = 'Nigeria',
  DUBAI = 'Dubai',
  CHINA = 'China',
  GHANA = 'Ghana',
  USA = 'USA',
  UK = 'UK',
  INTERNATIONAL = 'International'
}

export interface Product {
  id: string;
  title: string;
  price: number;
  currency: string;
  stock: number;
  category: Category;
  market: Market;
  description: string;
  image: string;
  sellerId: string;
  location: string;
  createdAt: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'buyer' | 'seller' | 'admin';
}

export interface TrackingInfo {
  carrier: string;
  trackingNumber: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  buyerId: string;
  sellerId: string;
  productId: string;
  amount: number;
  currency: string;
  status: 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';
  date: string;
  tracking?: TrackingInfo;
}

export interface AppState {
  user: User | null;
  items: Product[];
  orders: Order[];
  searchQuery: string;
  selectedCategory: Category | 'All';
  selectedMarket: Market;
}
