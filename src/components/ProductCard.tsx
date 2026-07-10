import React from 'react';
import { Star, Heart, Eye, ShoppingCart } from 'lucide-react';
import { Product, CountryConfig } from '../types';

interface ProductCardProps {
  key?: string;
  product: Product;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
  isWishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
  selectedCountry: CountryConfig;
}

export default function ProductCard({
  product,
  onAddToCart,
  onQuickView,
  isWishlisted,
  onToggleWishlist,
  selectedCountry
}: ProductCardProps) {
  const { name, price, originalPrice, rating, reviewsCount, image, badge, inStock, category } = product;

  // Convert prices based on selected country rate
  const displayPrice = Math.round(price * selectedCountry.rate);
  const displayOriginalPrice = originalPrice ? Math.round(originalPrice * selectedCountry.rate) : null;

  // Custom styling for badge
  const getBadgeStyle = (b: string) => {
    switch (b) {
      case 'Best Seller':
        return 'bg-amber-500 text-white';
      case 'New':
        return 'bg-blue-600 text-white';
      case 'Sale':
        return 'bg-rose-500 text-white';
      case 'Premium':
        return 'bg-purple-600 text-white';
      default:
        return 'bg-gray-600 text-white';
    }
  };

  return (
    <div 
      id={`product-card-${product.id}`}
      className="group bg-white rounded-2xl border border-gray-100 overflow-hidden flex flex-col justify-between hover:shadow-xl hover:border-gray-200/60 transition-all duration-300 relative"
    >
      {/* Product Image and Overlay */}
      <div className="relative aspect-4/3 w-full bg-gray-50 overflow-hidden">
        {/* Badge */}
        {badge && (
          <span className={`absolute top-3 left-3 z-10 px-2.5 py-1 rounded-lg text-[10px] font-bold font-mono tracking-wider uppercase shadow-xs ${getBadgeStyle(badge)}`}>
            {badge}
          </span>
        )}

        {/* Wishlist Button */}
        <button
          onClick={() => onToggleWishlist(product)}
          className={`absolute top-3 right-3 z-10 p-2 rounded-xl border transition-all duration-200 cursor-pointer shadow-xs ${
            isWishlisted
              ? 'bg-rose-50 border-rose-100 text-rose-500'
              : 'bg-white/80 backdrop-blur-xs border-transparent text-gray-500 hover:text-rose-500 hover:scale-105'
          }`}
          title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
        </button>

        {/* Product Image */}
        <img
          src={image}
          alt={name}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ${
            !inStock ? 'opacity-50 grayscale-40' : ''
          }`}
        />

        {/* Quick Actions Hover Mask */}
        {inStock && (
          <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
            <button
              onClick={() => onQuickView(product)}
              className="p-3 bg-white hover:bg-indigo-600 text-gray-800 hover:text-white rounded-xl shadow-md transform translate-y-3 group-hover:translate-y-0 transition-all duration-300 flex items-center justify-center cursor-pointer"
              title="Quick View"
            >
              <Eye className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Out of stock tag */}
        {!inStock && (
          <div className="absolute inset-x-0 bottom-0 bg-gray-900/80 backdrop-blur-xs text-white text-center py-2 text-xs font-mono font-bold tracking-widest uppercase">
            Out of Stock
          </div>
        )}
      </div>

      {/* Product Information */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Category */}
          <span className="text-[10px] font-mono font-bold tracking-widest text-indigo-600 uppercase mb-1 block">
            {category}
          </span>

          {/* Title */}
          <h3 
            onClick={() => onQuickView(product)}
            className="font-sans font-semibold text-gray-900 text-sm sm:text-base tracking-tight hover:text-indigo-600 cursor-pointer transition-colors line-clamp-1 mb-1.5"
          >
            {name}
          </h3>

          {/* Rating */}
          <div className="flex items-center gap-1.5 mb-3.5">
            <div className="flex items-center text-amber-400">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={`w-3.5 h-3.5 ${
                    i < Math.floor(rating) ? 'fill-amber-400' : 'text-gray-200'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-gray-500 font-medium">{rating} ({reviewsCount})</span>
          </div>
        </div>

        {/* Pricing & Add to Cart row */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-50">
          <div className="flex flex-col">
            {displayOriginalPrice && (
              <span className="text-xs text-gray-400 line-through font-mono font-medium">
                {selectedCountry.symbol}{displayOriginalPrice.toLocaleString()}
              </span>
            )}
            <span className="text-base sm:text-lg font-sans font-extrabold text-gray-900">
              {selectedCountry.symbol}{displayPrice.toLocaleString()}
            </span>
          </div>

          {/* Add to Cart button */}
          <button
            onClick={() => onAddToCart(product)}
            disabled={!inStock}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 cursor-pointer ${
              inStock
                ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs shadow-indigo-100 hover:shadow-md'
                : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
}
