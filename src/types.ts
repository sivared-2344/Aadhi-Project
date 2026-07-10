export interface CountryConfig {
  name: string;
  code: string;
  currency: string;
  symbol: string;
  rate: number; // exchange rate relative to base USD
  flag: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number; // For discount display
  rating: number;
  reviewsCount: number;
  image: string;
  description: string;
  specs: { [key: string]: string };
  badge?: 'Best Seller' | 'New' | 'Sale' | 'Premium' | 'Trending' | 'Organic' | 'Pure Gold';
  inStock: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedColor?: string;
}

export interface Coupon {
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minSpend?: number;
}

export interface ShippingDetails {
  fullName: string;
  email: string;
  address: string;
  city: string;
  zipCode: string;
  country: string;
}

export interface PaymentDetails {
  cardNumber: string;
  cardName: string;
  expiryDate: string;
  cvv: string;
}

export interface FilterState {
  searchQuery: string;
  category: string;
  minPrice: number;
  maxPrice: number;
  rating: number;
  sortBy: 'featured' | 'price-asc' | 'price-desc' | 'rating';
}
