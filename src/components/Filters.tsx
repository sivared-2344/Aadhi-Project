import React from 'react';
import { SlidersHorizontal, ArrowUpDown, Star, RotateCcw } from 'lucide-react';
import { FilterState, CountryConfig } from '../types';

interface FiltersProps {
  filterState: FilterState;
  setFilterState: React.Dispatch<React.SetStateAction<FilterState>>;
  onClearFilters: () => void;
  maxPriceLimit?: number;
  selectedCountry: CountryConfig;
}

export default function Filters({
  filterState,
  setFilterState,
  onClearFilters,
  maxPriceLimit = 2000,
  selectedCountry
}: FiltersProps) {
  
  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    setFilterState(prev => ({ ...prev, maxPrice: value }));
  };

  const handleRatingSelect = (rating: number) => {
    setFilterState(prev => ({ ...prev, rating: prev.rating === rating ? 0 : rating }));
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value as FilterState['sortBy'];
    setFilterState(prev => ({ ...prev, sortBy: value }));
  };

  const formatPriceLabel = (usdAmount: number) => {
    return `${selectedCountry.symbol}${Math.round(usdAmount * selectedCountry.rate).toLocaleString()}`;
  };

  return (
    <aside id="catalog-filters" className="bg-white rounded-2xl border border-gray-100 p-6 shadow-xs sticky top-24 self-start">
      <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-100">
        <div className="flex items-center gap-2 text-gray-900 font-sans font-semibold text-base">
          <SlidersHorizontal className="w-4.5 h-4.5 text-indigo-600" />
          <span>Filters</span>
        </div>
        <button
          onClick={onClearFilters}
          className="flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-indigo-600 transition-colors py-1 px-2.5 rounded-lg hover:bg-gray-50 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      {/* Sort Section */}
      <div className="mb-6">
        <label className="block text-xs font-mono uppercase tracking-wider text-gray-400 font-semibold mb-2 flex items-center gap-1.5">
          <ArrowUpDown className="w-3.5 h-3.5" />
          <span>Sort By</span>
        </label>
        <select
          value={filterState.sortBy}
          onChange={handleSortChange}
          className="w-full text-sm bg-gray-50 border border-gray-200 text-gray-800 py-2.5 px-3 rounded-xl focus:border-indigo-500 focus:bg-white focus:ring-1 focus:ring-indigo-500 transition-all cursor-pointer"
        >
          <option value="featured">Featured</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
          <option value="rating">Customer Rating</option>
        </select>
      </div>

      {/* Price Range Section */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-mono uppercase tracking-wider text-gray-400 font-semibold">Max Price</span>
          <span className="font-sans font-bold text-indigo-600 text-sm">
            {formatPriceLabel(filterState.maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min="0"
          max={maxPriceLimit}
          step="50"
          value={filterState.maxPrice}
          onChange={handlePriceChange}
          className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
        />
        <div className="flex justify-between text-[11px] text-gray-400 font-medium mt-1">
          <span>{formatPriceLabel(0)}</span>
          <span>{formatPriceLabel(maxPriceLimit)}</span>
        </div>
      </div>

      {/* Rating Section */}
      <div className="mb-2">
        <span className="block text-xs font-mono uppercase tracking-wider text-gray-400 font-semibold mb-2.5">
          Minimum Rating
        </span>
        <div className="space-y-1.5">
          {[4, 3, 0].map((stars) => {
            if (stars === 0) {
              return (
                <button
                  key="all-ratings"
                  onClick={() => handleRatingSelect(0)}
                  className={`w-full flex items-center justify-between text-xs sm:text-sm font-medium py-1.5 px-2.5 rounded-lg transition-all cursor-pointer ${
                    filterState.rating === 0
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span>All Ratings</span>
                </button>
              );
            }
            return (
              <button
                key={`rating-${stars}`}
                onClick={() => handleRatingSelect(stars)}
                className={`w-full flex items-center justify-between text-xs sm:text-sm font-medium py-1.5 px-2.5 rounded-lg transition-all cursor-pointer ${
                  filterState.rating === stars
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-1">
                  <div className="flex items-center">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < stars ? 'fill-amber-400 text-amber-400' : 'text-gray-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-gray-700 font-medium text-xs ml-1">& Up</span>
                </div>
                {filterState.rating === stars && (
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quick Tips */}
      <div className="mt-8 p-4 bg-indigo-50/40 rounded-xl border border-indigo-50/50">
        <h4 className="text-xs font-semibold text-indigo-900 mb-1">Coupon Codes Available</h4>
        <ul className="text-[11px] text-indigo-700/80 space-y-1">
          <li>🏷️ <strong className="font-semibold text-indigo-800">AADHI10</strong>: 10% Off Sitewide</li>
          <li>🏷️ <strong className="font-semibold text-indigo-800">SUPER50</strong>: $50 Off over $300</li>
          <li>🚚 <strong className="font-semibold text-indigo-800">FREESHIP</strong>: Free Shipping</li>
        </ul>
      </div>
    </aside>
  );
}
