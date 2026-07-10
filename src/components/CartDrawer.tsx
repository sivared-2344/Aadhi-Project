import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Plus, Minus, Trash2, Tag, Check, AlertCircle, ShoppingBag, ArrowRight } from 'lucide-react';
import { CartItem, Coupon, CountryConfig } from '../types';
import { COUPONS } from '../data';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onProceedToCheckout: () => void;
  appliedCoupon: Coupon | null;
  setAppliedCoupon: (coupon: Coupon | null) => void;
  selectedCountry: CountryConfig;
}

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onProceedToCheckout,
  appliedCoupon,
  setAppliedCoupon,
  selectedCountry
}: CartDrawerProps) {
  if (!isOpen) return null;

  const [couponInput, setCouponInput] = useState<string>('');
  const [couponError, setCouponError] = useState<string | null>(null);
  const [couponSuccess, setCouponSuccess] = useState<string | null>(null);

  // Helper formatting function for prices
  const formatPrice = (usdAmount: number) => {
    return `${selectedCountry.symbol}${(usdAmount * selectedCountry.rate).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  // Math Calculations (in USD)
  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  
  // Calculate discount
  let discount = 0;
  let isFreeShippingCoupon = false;

  if (appliedCoupon) {
    if (appliedCoupon.code === 'FREESHIP') {
      isFreeShippingCoupon = true;
    } else if (appliedCoupon.discountType === 'percentage') {
      discount = (subtotal * appliedCoupon.value) / 100;
    } else if (appliedCoupon.discountType === 'fixed') {
      const minSpend = appliedCoupon.minSpend || 0;
      if (subtotal >= minSpend) {
        discount = appliedCoupon.value;
      } else {
        discount = 0;
      }
    }
  }

  // Tax: 8.25% of discounted subtotal
  const taxableAmount = Math.max(0, subtotal - discount);
  const tax = taxableAmount * 0.0825;

  // Shipping flat: $15. Free if subtotal after discount is above $500 OR if free shipping coupon applied
  const isShippingWaived = subtotal > 500 || isFreeShippingCoupon;
  const shipping = cartItems.length === 0 ? 0 : isShippingWaived ? 0 : 15;

  // Grand Total
  const total = taxableAmount + tax + shipping;

  // Coupon application handler
  const handleApplyCoupon = () => {
    setCouponError(null);
    setCouponSuccess(null);

    const formattedCode = couponInput.trim().toUpperCase();
    if (!formattedCode) {
      setCouponError('Please enter a coupon code.');
      return;
    }

    const coupon = COUPONS.find(c => c.code === formattedCode);

    if (!coupon) {
      setCouponError('Invalid coupon code. Try TECH10, SUPER50 or FREESHIP.');
      return;
    }

    if (coupon.minSpend && subtotal < coupon.minSpend) {
      setCouponError(`Minimum spend of ${formatPrice(coupon.minSpend)} required for this coupon.`);
      return;
    }

    // Success
    setAppliedCoupon(coupon);
    setCouponSuccess(`Coupon "${coupon.code}" applied successfully!`);
    setCouponInput('');
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponSuccess(null);
    setCouponError(null);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-gray-950/40 backdrop-blur-xs"
        />

        <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.35, ease: 'easeInOut' }}
            className="w-screen max-w-md bg-white shadow-2xl flex flex-col justify-between"
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-50 rounded-lg text-indigo-600">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <h2 className="font-sans font-bold text-gray-900 text-lg sm:text-xl tracking-tight">
                  Shopping Basket
                </h2>
                <span className="text-xs font-mono bg-gray-100 text-gray-600 px-2.5 py-0.5 rounded-full font-bold">
                  {cartItems.reduce((acc, i) => acc + i.quantity, 0)}
                </span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-900 hover:bg-gray-50 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-500 mb-4 animate-bounce">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <h3 className="font-sans font-semibold text-gray-900 text-base mb-1">Your cart is empty</h3>
                  <p className="text-xs text-gray-500 max-w-xs leading-relaxed mb-6">
                    Looks like you haven't added any premium tech products to your basket yet.
                  </p>
                  <button
                    onClick={onClose}
                    className="text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 py-2.5 px-5 rounded-xl cursor-pointer shadow-sm shadow-indigo-100"
                  >
                    Start Browsing Products
                  </button>
                </div>
              ) : (
                <>
                  {/* Clear all triggers */}
                  <div className="flex justify-between items-center pb-2 border-b border-gray-50">
                    <span className="text-xs text-gray-400 font-medium">Selected Items</span>
                    <button
                      onClick={onClearCart}
                      className="text-xs font-bold text-rose-500 hover:text-rose-700 hover:underline transition-colors cursor-pointer"
                    >
                      Clear All Items
                    </button>
                  </div>

                  {/* Cart Items Scroll list */}
                  <div className="space-y-3.5">
                    {cartItems.map((item) => (
                      <div
                        key={`${item.product.id}-${item.selectedColor || 'default'}`}
                        className="flex items-center gap-4 bg-gray-50/50 hover:bg-gray-50 border border-gray-100 p-3.5 rounded-2xl transition-all"
                      >
                        {/* Thumbnail */}
                        <div className="w-16 h-16 rounded-xl overflow-hidden bg-white border border-gray-100 flex-shrink-0">
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Middle info */}
                        <div className="flex-1 min-w-0">
                          <h4 className="font-sans font-bold text-gray-900 text-sm tracking-tight truncate">
                            {item.product.name}
                          </h4>
                          {item.selectedColor && (
                            <span className="text-[10px] font-mono text-gray-400 font-bold">
                              {item.selectedColor}
                            </span>
                          )}
                          <div className="flex items-center justify-between mt-1">
                            {/* Product price counter */}
                            <span className="font-sans font-semibold text-gray-600 text-xs">
                              {formatPrice(item.product.price)} each
                            </span>
                            <span className="font-sans font-extrabold text-indigo-600 text-sm">
                              {formatPrice(item.product.price * item.quantity)}
                            </span>
                          </div>

                          {/* Control actions row */}
                          <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-gray-100/60">
                            {/* Quantity buttons */}
                            <div className="flex items-center bg-white border border-gray-200 rounded-lg p-0.5">
                              <button
                                onClick={() => onUpdateQuantity(item.product.id, -1)}
                                className="p-1 hover:bg-gray-50 text-gray-500 hover:text-gray-900 rounded transition-all cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-8 text-center text-xs font-bold text-gray-900">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => onUpdateQuantity(item.product.id, 1)}
                                className="p-1 hover:bg-gray-50 text-gray-500 hover:text-gray-900 rounded transition-all cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Trash button */}
                            <button
                              onClick={() => onRemoveItem(item.product.id)}
                              className="p-1.5 rounded-lg bg-white border border-gray-200 text-gray-400 hover:text-rose-600 hover:bg-rose-50 hover:border-rose-100 transition-all cursor-pointer"
                              title="Delete Item"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Calculations & Checkout */}
            {cartItems.length > 0 && (
              <div className="p-6 border-t border-gray-100 bg-gray-50/50">
                {/* Coupon Code Entry */}
                <div className="mb-4">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Coupon: TECH10, SUPER50..."
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        disabled={!!appliedCoupon}
                        className="w-full text-xs bg-white border border-gray-200 rounded-xl py-2.5 pl-9 pr-3 uppercase focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all disabled:opacity-50 font-mono"
                      />
                    </div>
                    {appliedCoupon ? (
                      <button
                        onClick={handleRemoveCoupon}
                        className="py-2.5 px-4 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-xl text-xs font-bold transition-all cursor-pointer"
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        onClick={handleApplyCoupon}
                        className="py-2.5 px-4 bg-gray-900 hover:bg-indigo-600 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-xs"
                      >
                        Apply
                      </button>
                    )}
                  </div>

                  {/* Feedback alerts */}
                  {couponError && (
                    <div className="flex items-center gap-1 text-rose-500 text-[11px] font-medium mt-1.5">
                      <AlertCircle className="w-3 h-3 flex-shrink-0" />
                      <span>{couponError}</span>
                    </div>
                  )}
                  {couponSuccess && (
                    <div className="flex items-center gap-1 text-emerald-600 text-[11px] font-bold mt-1.5">
                      <Check className="w-3 h-3 flex-shrink-0" />
                      <span>{couponSuccess}</span>
                    </div>
                  )}
                </div>

                {/* Pricing summary */}
                <div className="space-y-2 text-xs sm:text-sm font-sans mb-5 pb-5 border-b border-gray-200">
                  <div className="flex justify-between text-gray-500">
                    <span>Subtotal</span>
                    <span className="font-semibold text-gray-800">{formatPrice(subtotal)}</span>
                  </div>

                  {/* Discount row */}
                  {appliedCoupon && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>Discount ({appliedCoupon.code})</span>
                      <span>
                        {appliedCoupon.code === 'FREESHIP' ? 'Free Shipping' : `-${formatPrice(discount)}`}
                      </span>
                    </div>
                  )}

                  {/* Tax row */}
                  <div className="flex justify-between text-gray-500">
                    <span>Estimated Tax (8.25%)</span>
                    <span className="font-semibold text-gray-800">{formatPrice(tax)}</span>
                  </div>

                  {/* Shipping row */}
                  <div className="flex justify-between text-gray-500">
                    <span>Shipping</span>
                    <span className="font-semibold text-gray-800">
                      {shipping === 0 ? (
                        <span className="text-emerald-600 font-bold uppercase tracking-wide text-[10px] bg-emerald-50 px-2 py-0.5 rounded-md">
                          Free
                        </span>
                      ) : (
                        formatPrice(shipping)
                      )}
                    </span>
                  </div>

                  {subtotal < 500 && !isFreeShippingCoupon && (
                    <div className="text-[10px] text-indigo-600 font-mono mt-1 text-right">
                      Spend {formatPrice(501 - subtotal)} more for free shipping!
                    </div>
                  )}
                </div>

                {/* Grand total */}
                <div className="flex justify-between items-baseline mb-6">
                  <span className="text-sm font-bold text-gray-900 font-sans">Grand Total</span>
                  <span className="text-xl sm:text-2xl font-black text-indigo-600 font-sans">
                    {formatPrice(total)}
                  </span>
                </div>

                {/* Primary Button */}
                <button
                  onClick={onProceedToCheckout}
                  className="w-full flex items-center justify-center gap-2 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl text-sm shadow-lg shadow-indigo-100 hover:shadow-xl hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <span>Proceed to Secured Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
}
