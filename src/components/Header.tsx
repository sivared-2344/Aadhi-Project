import React from 'react';
import { ShoppingBag, Search, Heart, Store } from 'lucide-react';
import { FilterState, CountryConfig } from '../types';
import { COUNTRIES } from '../data';

interface HeaderProps {
  filterState: FilterState;
  setFilterState: React.Dispatch<React.SetStateAction<FilterState>>;
  cartCount: number;
  onOpenCart: () => void;
  wishlistCount: number;
  onViewWishlist: () => void;
  onClearFilters: () => void;
  selectedCountry: CountryConfig;
  onCountryChange: (country: CountryConfig) => void;
}

export default function Header({
  filterState,
  setFilterState,
  cartCount,
  onOpenCart,
  wishlistCount,
  onViewWishlist,
  onClearFilters,
  selectedCountry,
  onCountryChange
}: HeaderProps) {
  const categories = ['All', 'Electronics', 'Clothing', 'Groceries', 'Jewelry'];

  return (
    <header id="app-header" className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          
          {/* Logo */}
          <div 
            id="brand-logo-container" 
            className="flex items-center gap-2 cursor-pointer group"
            onClick={onClearFilters}
          >
            <div className="p-2.5 bg-indigo-600 rounded-xl text-white group-hover:bg-indigo-700 transition-all duration-300 shadow-sm shadow-indigo-100">
              <Store className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <span className="font-sans font-bold text-lg sm:text-xl tracking-tight text-gray-900 group-hover:text-indigo-600 transition-colors">
                aadhi Store
              </span>
              <span className="hidden sm:block text-[10px] font-mono uppercase tracking-widest text-gray-400 font-medium">
                Everyday Everything
              </span>
            </div>
          </div>

          {/* Search Box - Dynamic and centered on desktop */}
          <div id="header-search-bar" className="flex-1 max-w-md mx-2 sm:mx-8 relative">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Search className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <input
              type="text"
              placeholder="Search groceries, clothing, jewelry, tech..."
              value={filterState.searchQuery}
              onChange={(e) => setFilterState(prev => ({ ...prev, searchQuery: e.target.value }))}
              className="block w-full rounded-xl border border-gray-200 bg-gray-50/50 py-2 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-400 focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all"
            />
          </div>

          {/* Action Buttons */}
          <div id="header-actions" className="flex items-center gap-2 sm:gap-4">
            
            {/* Country Selector */}
            <div className="relative flex items-center">
              <select
                value={selectedCountry.code}
                onChange={(e) => {
                  const found = COUNTRIES.find(c => c.code === e.target.value);
                  if (found) onCountryChange(found);
                }}
                className="bg-gray-50/80 hover:bg-gray-100 border border-gray-200/80 rounded-xl px-2 sm:px-3 py-2 text-xs sm:text-sm font-semibold text-gray-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer transition-all"
                title="Select Country & Currency"
              >
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.currency} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>

            {/* Wishlist Button */}
            <button
              id="wishlist-trigger-btn"
              onClick={onViewWishlist}
              className="relative p-2.5 text-gray-600 hover:text-rose-600 hover:bg-rose-50/50 rounded-xl transition-all"
              title="View Wishlist"
            >
              <Heart className="w-5 h-5 sm:w-6 sm:h-6" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[10px] font-medium text-white ring-2 ring-white animate-pulse">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Shopping Cart Button */}
            <button
              id="cart-trigger-btn"
              onClick={onOpenCart}
              className="relative flex items-center gap-2 p-2.5 text-gray-700 hover:text-indigo-600 hover:bg-indigo-50/50 rounded-xl transition-all font-sans font-medium text-sm"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white ring-2 ring-white animate-scale">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="hidden md:inline">Cart</span>
            </button>
          </div>
        </div>

        {/* Categories Bar */}
        <div id="header-categories-nav" className="flex overflow-x-auto py-3 gap-1 border-t border-gray-50 scrollbar-none">
          {categories.map((cat) => {
            const isSelected = (cat === 'All' && filterState.category === '') || (filterState.category === cat);
            return (
              <button
                key={cat}
                onClick={() => setFilterState(prev => ({ ...prev, category: cat === 'All' ? '' : cat }))}
                className={`whitespace-nowrap rounded-lg px-4 py-1.5 text-xs sm:text-sm font-medium tracking-tight transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-gray-500 hover:text-indigo-600 hover:bg-gray-50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
}
