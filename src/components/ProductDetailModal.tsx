import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Star, ShoppingBag, Plus, Minus, ShieldCheck, Truck, RefreshCcw } from 'lucide-react';
import { Product, CountryConfig } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, color: string) => void;
  selectedCountry: CountryConfig;
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  selectedCountry
}: ProductDetailModalProps) {
  if (!product) return null;

  const { name, price, originalPrice, rating, reviewsCount, image, description, specs, badge, inStock, category } = product;

  // Convert prices based on selected country rate
  const displayPrice = Math.round(price * selectedCountry.rate);
  const displayOriginalPrice = originalPrice ? Math.round(originalPrice * selectedCountry.rate) : null;

  // Quantity hook
  const [quantity, setQuantity] = useState<number>(1);
  
  // Color picker state
  const colors = ['Titanium Space', 'Glacier Silver', 'Deep Midnight'];
  const [selectedColor, setSelectedColor] = useState<string>(colors[0]);

  const handleIncrement = () => {
    setQuantity(prev => prev + 1);
  };

  const handleDecrement = () => {
    setQuantity(prev => (prev > 1 ? prev - 1 : 1));
  };

  const handleAddAndClose = () => {
    onAddToCart(product, quantity, selectedColor);
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
        />

        {/* Modal Sheet */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          className="relative bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto z-10 border border-gray-100 flex flex-col md:flex-row"
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-gray-900 transition-all cursor-pointer border border-gray-100"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Left Column: Visual Assets */}
          <div className="w-full md:w-1/2 p-6 sm:p-8 flex flex-col justify-center bg-gray-50/50 border-r border-gray-100">
            <div className="relative aspect-4/3 rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm">
              {badge && (
                <span className="absolute top-4 left-4 z-10 px-2.5 py-1 bg-indigo-600 text-white rounded-lg text-xs font-bold font-mono uppercase tracking-wider">
                  {badge}
                </span>
              )}
              <img
                src={image}
                alt={name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Quick Guarantees */}
            <div className="grid grid-cols-3 gap-2 mt-6 pt-6 border-t border-gray-100">
              <div className="flex flex-col items-center text-center p-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600 mb-1" />
                <span className="text-[10px] font-semibold text-gray-800">2-Year Warranty</span>
                <span className="text-[9px] text-gray-400 mt-0.5">Brand Certified</span>
              </div>
              <div className="flex flex-col items-center text-center p-2">
                <Truck className="w-5 h-5 text-indigo-600 mb-1" />
                <span className="text-[10px] font-semibold text-gray-800">Free Delivery</span>
                <span className="text-[9px] text-gray-400 mt-0.5">To {selectedCountry.name}</span>
              </div>
              <div className="flex flex-col items-center text-center p-2">
                <RefreshCcw className="w-5 h-5 text-indigo-600 mb-1" />
                <span className="text-[10px] font-semibold text-gray-800">30-Day Return</span>
                <span className="text-[9px] text-gray-400 mt-0.5">Hassle-Free Swap</span>
              </div>
            </div>
          </div>

          {/* Right Column: Spec Sheets & State controllers */}
          <div className="w-full md:w-1/2 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              {/* Category Breadcrumb */}
              <span className="text-xs font-mono font-bold tracking-widest text-indigo-600 uppercase mb-1.5 block">
                {category}
              </span>

              {/* Title */}
              <h2 className="font-sans font-bold text-gray-900 text-xl sm:text-2xl tracking-tight mb-2">
                {name}
              </h2>

              {/* Stars Score */}
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(rating) ? 'fill-amber-400' : 'text-gray-200'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-600 font-medium">
                  {rating} stars ({reviewsCount} customer reviews)
                </span>
              </div>

              {/* Price Tag */}
              <div className="flex items-baseline gap-3 mb-5 bg-indigo-50/30 p-3.5 rounded-2xl border border-indigo-50/50">
                <span className="text-2xl font-sans font-extrabold text-gray-900">
                  {selectedCountry.symbol}{displayPrice.toLocaleString()}
                </span>
                {displayOriginalPrice && (
                  <>
                    <span className="text-sm text-gray-400 line-through font-mono">
                      {selectedCountry.symbol}{displayOriginalPrice.toLocaleString()}
                    </span>
                    <span className="text-xs font-bold font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                      SAVE {Math.round(((displayOriginalPrice - displayPrice) / displayOriginalPrice) * 100)}%
                    </span>
                  </>
                )}
              </div>

              {/* Overview Description */}
              <p className="text-sm text-gray-600 leading-relaxed mb-6">
                {description}
              </p>

              {/* Color Selection */}
              <div className="mb-6">
                <span className="block text-xs font-mono font-bold uppercase tracking-wider text-gray-400 mb-2">
                  Select Finish: <span className="text-gray-700">{selectedColor}</span>
                </span>
                <div className="flex gap-2.5">
                  {colors.map((col, index) => {
                    const colorClasses = [
                      'bg-slate-700 ring-slate-700',
                      'bg-zinc-300 ring-zinc-300',
                      'bg-slate-900 ring-slate-900'
                    ];
                    const isSelected = selectedColor === col;
                    return (
                      <button
                        key={col}
                        onClick={() => setSelectedColor(col)}
                        className={`w-8 h-8 rounded-full border border-white cursor-pointer transition-all ${colorClasses[index]} ${
                          isSelected ? 'ring-2 ring-offset-2 scale-110' : 'opacity-70 hover:opacity-100'
                        }`}
                        title={col}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Specifications Block */}
              <div className="mb-6">
                <span className="block text-xs font-mono font-bold uppercase tracking-wider text-gray-400 mb-2">
                  Technical Specifications
                </span>
                <div className="border border-gray-100 rounded-xl overflow-hidden text-xs">
                  {Object.entries(specs).map(([key, val], index) => (
                    <div
                      key={key}
                      className={`flex justify-between p-2.5 ${
                        index % 2 === 0 ? 'bg-gray-50/50' : 'bg-white'
                      }`}
                    >
                      <span className="font-medium text-gray-500 w-1/3">{key}</span>
                      <span className="font-semibold text-gray-800 w-2/3 pl-2 text-right">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Interaction Row */}
            <div className="pt-6 border-t border-gray-100 flex items-center gap-4">
              {/* Quantity Selector */}
              {inStock && (
                <div className="flex items-center bg-gray-50 border border-gray-200 rounded-xl p-1">
                  <button
                    onClick={handleDecrement}
                    className="p-2 hover:bg-white text-gray-500 hover:text-gray-900 rounded-lg transition-all cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center text-sm font-sans font-bold text-gray-900">
                    {quantity}
                  </span>
                  <button
                    onClick={handleIncrement}
                    className="p-2 hover:bg-white text-gray-500 hover:text-gray-900 rounded-lg transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              )}

              {/* Add to Cart button */}
              <button
                onClick={handleAddAndClose}
                disabled={!inStock}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
                  inStock
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-100 hover:shadow-xl hover:-translate-y-0.5'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                <ShoppingBag className="w-4.5 h-4.5" />
                <span>{inStock ? 'Add Item to Cart' : 'Temporarily Out of Stock'}</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
