import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, Sparkles, SlidersHorizontal, Heart, 
  X, BadgeAlert, RefreshCw, Star, ArrowRight, ShieldCheck 
} from 'lucide-react';

import { PRODUCTS, COUNTRIES } from './data';
import { Product, CartItem, FilterState, Coupon, CountryConfig } from './types';
import Header from './components/Header';
import Filters from './components/Filters';
import ProductCard from './components/ProductCard';
import ProductDetailModal from './components/ProductDetailModal';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';

export default function App() {
  // Global country/currency config state
  const [selectedCountry, setSelectedCountry] = useState<CountryConfig>(() => {
    const saved = localStorage.getItem('aadhi_store_country');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const found = COUNTRIES.find(c => c.code === parsed.code);
        if (found) return found;
      } catch (e) {
        // Ignore parsing error
      }
    }
    return COUNTRIES[0]; // Default to US
  });

  // Storefront catalog states
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('techstore_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [wishlist, setWishlist] = useState<Product[]>(() => {
    const saved = localStorage.getItem('techstore_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [filterState, setFilterState] = useState<FilterState>({
    searchQuery: '',
    category: '',
    minPrice: 0,
    maxPrice: 2000,
    rating: 0,
    sortBy: 'featured'
  });

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);

  // Responsive state
  const [showMobileFilters, setShowMobileFilters] = useState<boolean>(false);
  const [showWishlistOnly, setShowWishlistOnly] = useState<boolean>(false);
  const [showPromo, setShowPromo] = useState<boolean>(true);

  // Sync to localstorage
  useEffect(() => {
    localStorage.setItem('aadhi_store_country', JSON.stringify(selectedCountry));
  }, [selectedCountry]);

  useEffect(() => {
    localStorage.setItem('techstore_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('techstore_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  // Handle Cart Operations
  const handleAddToCart = (product: Product, quantity = 1, color = 'Titanium Space') => {
    setCart(prev => {
      const existingIndex = prev.findIndex(item => 
        item.product.id === product.id && item.selectedColor === color
      );

      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      }

      return [...prev, { product, quantity, selectedColor: color }];
    });

    // Automatically trigger cart open as confirmation
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCart(prev => 
      prev.map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + delta;
          return { ...item, quantity: Math.max(1, newQty) };
        }
        return item;
      })
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
    setAppliedCoupon(null);
  };

  const handleOrderCompleted = () => {
    // Clear cart and active coupon after purchase
    setCart([]);
    setAppliedCoupon(null);
  };

  // Wishlist actions
  const handleToggleWishlist = (product: Product) => {
    setWishlist(prev => {
      const isAlreadyIn = prev.some(item => item.id === product.id);
      if (isAlreadyIn) {
        return prev.filter(item => item.id !== product.id);
      }
      return [...prev, product];
    });
  };

  const handleClearFilters = () => {
    setFilterState({
      searchQuery: '',
      category: '',
      minPrice: 0,
      maxPrice: 2000,
      rating: 0,
      sortBy: 'featured'
    });
    setShowWishlistOnly(false);
  };

  // Filter & Sort Logic
  const filteredProducts = PRODUCTS.filter(product => {
    // 1. Category check
    if (filterState.category && product.category !== filterState.category) {
      return false;
    }

    // 2. Wishlist only check
    if (showWishlistOnly && !wishlist.some(w => w.id === product.id)) {
      return false;
    }

    // 3. Search text match
    if (filterState.searchQuery.trim()) {
      const q = filterState.searchQuery.toLowerCase();
      const matchName = product.name.toLowerCase().includes(q);
      const matchCategory = product.category.toLowerCase().includes(q);
      const matchSpecs = Object.values(product.specs).some(val => val.toLowerCase().includes(q));
      if (!matchName && !matchCategory && !matchSpecs) return false;
    }

    // 4. Price bounds check
    if (product.price > filterState.maxPrice) {
      return false;
    }

    // 5. Rating check
    if (filterState.rating > 0 && product.rating < filterState.rating) {
      return false;
    }

    // 6. Max price should bounds check with respect to currency (filterState holds USD equivalent)
    return true;
  }).sort((a, b) => {
    // 6. Sort checks
    if (filterState.sortBy === 'price-asc') {
      return a.price - b.price;
    }
    if (filterState.sortBy === 'price-desc') {
      return b.price - a.price;
    }
    if (filterState.sortBy === 'rating') {
      return b.rating - a.rating;
    }
    return 0; // Default Featured (order of PRODUCTS array)
  });

  return (
    <div id="aadhi-store-app" className="min-h-screen bg-gray-50/50 flex flex-col font-sans selection:bg-indigo-100 selection:text-indigo-950">
      
      {/* Top Promotion Announcement Bar */}
      {showPromo && (
        <div id="promo-banner" className="bg-indigo-600 text-white py-2.5 px-4 text-center text-xs font-medium flex items-center justify-between sm:justify-center gap-3 relative transition-all">
          <div className="flex items-center gap-1.5 sm:mx-auto">
            <Sparkles className="w-4.5 h-4.5 text-amber-300 animate-pulse flex-shrink-0" />
            <span>
              🚚 <strong className="font-bold">FREE SHIPPING</strong> on all orders over {selectedCountry.symbol}{Math.round(500 * selectedCountry.rate).toLocaleString()}! Use code <strong className="font-bold font-mono bg-white/10 px-1.5 py-0.5 rounded-sm">AADHI10</strong> for 10% off.
            </span>
          </div>
          <button 
            onClick={() => setShowPromo(false)}
            className="p-1 hover:bg-white/10 rounded-md transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main sticky navigation header */}
      <Header
        filterState={filterState}
        setFilterState={setFilterState}
        cartCount={cart.reduce((sum, item) => sum + item.quantity, 0)}
        onOpenCart={() => setIsCartOpen(true)}
        wishlistCount={wishlist.length}
        onViewWishlist={() => setShowWishlistOnly(prev => !prev)}
        onClearFilters={handleClearFilters}
        selectedCountry={selectedCountry}
        onCountryChange={setSelectedCountry}
      />

      {/* Core Store Layout */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        
        {/* Wishlist only view indicator banner */}
        {showWishlistOnly && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 p-4 bg-rose-50/60 border border-rose-100 rounded-2xl flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
              <div>
                <h3 className="font-sans font-bold text-gray-900 text-sm">Viewing Saved Favorites</h3>
                <p className="text-xs text-gray-500">Only showing items you added to your personal wishlist catalog.</p>
              </div>
            </div>
            <button
              onClick={() => setShowWishlistOnly(false)}
              className="text-xs font-bold text-rose-600 hover:text-rose-800 hover:underline cursor-pointer"
            >
              Show All Products
            </button>
          </motion.div>
        )}

        {/* Dynamic Mobile Filter Toggles */}
        <div id="mobile-filter-bar" className="lg:hidden flex gap-3 mb-6">
          <button
            onClick={() => setShowMobileFilters(prev => !prev)}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-white border border-gray-200 text-gray-700 font-bold rounded-xl text-xs sm:text-sm cursor-pointer hover:bg-gray-50 transition-colors"
          >
            <SlidersHorizontal className="w-4.5 h-4.5 text-indigo-600" />
            <span>{showMobileFilters ? 'Hide Filters' : 'Show Advanced Filters'}</span>
          </button>
        </div>

        {/* Main Columns (Left: Filters, Right: Product Grid) */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          
          {/* Filters Sidebar (Responsive) */}
          <div className={`col-span-1 ${showMobileFilters ? 'block' : 'hidden lg:block'}`}>
            <Filters
              filterState={filterState}
              setFilterState={setFilterState}
              onClearFilters={handleClearFilters}
              selectedCountry={selectedCountry}
            />
          </div>

          {/* Product Cards Catalog Grid */}
          <section id="products-catalog-section" className="col-span-1 lg:col-span-3 space-y-6">
            
            {/* Catalog Grid Header Stats */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest">
                Showing {filteredProducts.length} items
              </span>
              
              {/* Reset filter helpers */}
              {(filterState.searchQuery || filterState.category || filterState.rating > 0 || filterState.maxPrice < 2000 || showWishlistOnly) && (
                <button
                  onClick={handleClearFilters}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer"
                >
                  Clear search parameters
                </button>
              )}
            </div>

            {/* Catalog Grid */}
            {filteredProducts.length === 0 ? (
              <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center py-16 flex flex-col items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 mb-4">
                  <BadgeAlert className="w-8 h-8" />
                </div>
                <h3 className="font-sans font-semibold text-gray-900 text-base mb-1">No products found</h3>
                <p className="text-xs text-gray-500 max-w-sm leading-relaxed mb-6">
                  We couldn't find any products matching your specific query, price tags, or chosen filter settings.
                </p>
                <button
                  onClick={handleClearFilters}
                  className="text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 py-2.5 px-6 rounded-xl cursor-pointer"
                >
                  Reset All Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={(p) => handleAddToCart(p, 1)}
                    onQuickView={(p) => setSelectedProduct(p)}
                    isWishlisted={wishlist.some(w => w.id === product.id)}
                    onToggleWishlist={handleToggleWishlist}
                    selectedCountry={selectedCountry}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Footer detailing */}
      <footer id="app-footer" className="bg-white border-t border-gray-100 mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-b border-gray-100 pb-12 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-indigo-600 rounded-lg text-white">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <span className="font-sans font-bold text-base text-gray-900 tracking-tight">aadhi Store Online</span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed max-w-xs">
                Your favorite online store for the best deals in groceries, electronics, clothing, gold necklaces, and more.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-mono font-bold uppercase text-gray-400 tracking-widest mb-4">Secured Platform</h4>
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs text-gray-600">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>SSL encrypted checkout tunnels</span>
                </div>
                <p className="text-[11px] text-gray-400">
                  We use full AES-256 secure sandboxing protocols. Your real transaction cards are never stored or transmitted in plain text.
                </p>
              </div>
            </div>
            <div>
              <h4 className="text-xs font-mono font-bold uppercase text-gray-400 tracking-widest mb-4">Accepted Processing</h4>
              <div className="flex flex-wrap gap-2 text-[10px] font-mono text-gray-500">
                <span className="bg-gray-50 border border-gray-100 px-2 py-1 rounded">VISA</span>
                <span className="bg-gray-50 border border-gray-100 px-2 py-1 rounded">MASTERCARD</span>
                <span className="bg-gray-50 border border-gray-100 px-2 py-1 rounded">DISCOVER</span>
                <span className="bg-gray-50 border border-gray-100 px-2 py-1 rounded">APPLE PAY</span>
              </div>
              <p className="text-[11px] text-gray-400 mt-4">
                Designed and deployed client-only for rapid sandbox browsing. No database or API limits.
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between text-xs text-gray-400 gap-4">
            <span>© 2026 aadhi Store Inc. All rights reserved.</span>
            <div className="flex gap-4">
              <a href="#" className="hover:text-indigo-600 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-indigo-600 transition-colors">Service Terms</a>
              <a href="#" className="hover:text-indigo-600 transition-colors">Contact Support</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Cart Sliding Sidebar Panel */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        onProceedToCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
        appliedCoupon={appliedCoupon}
        setAppliedCoupon={setAppliedCoupon}
        selectedCountry={selectedCountry}
      />

      {/* Product specs Quick View modal */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(p, qty, col) => handleAddToCart(p, qty, col)}
        selectedCountry={selectedCountry}
      />

      {/* SECURED CHECKOUT MULTISTEP MODAL */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cart}
        appliedCoupon={appliedCoupon}
        onOrderCompleted={handleOrderCompleted}
        selectedCountry={selectedCountry}
      />

    </div>
  );
}
