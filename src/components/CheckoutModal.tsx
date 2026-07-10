import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, Truck, CreditCard, CheckCircle2, ChevronRight, 
  ChevronLeft, Printer, ShoppingBag, ShieldCheck, Star 
} from 'lucide-react';
import { CartItem, Coupon, ShippingDetails, PaymentDetails, CountryConfig } from '../types';
import { COUNTRIES } from '../data';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  appliedCoupon: Coupon | null;
  onOrderCompleted: () => void; // Callback to empty cart in parent
  selectedCountry: CountryConfig;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems,
  appliedCoupon,
  onOrderCompleted,
  selectedCountry
}: CheckoutModalProps) {
  if (!isOpen) return null;

  const [step, setStep] = useState<number>(1);
  const [shipping, setShipping] = useState<ShippingDetails>({
    fullName: '',
    email: '',
    address: '',
    city: '',
    zipCode: '',
    country: selectedCountry.name
  });

  const [payment, setPayment] = useState<PaymentDetails>({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: ''
  });

  const [shippingErrors, setShippingErrors] = useState<{ [key: string]: string }>({});
  const [paymentErrors, setPaymentErrors] = useState<{ [key: string]: string }>({});
  const [orderNumber] = useState<string>(() => `AM-${Math.floor(100000 + Math.random() * 900000)}-2026`);

  // Helper formatting function for prices
  const formatPrice = (usdAmount: number) => {
    return `${selectedCountry.symbol}${(usdAmount * selectedCountry.rate).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;
  };

  // Math calculations (in USD)
  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  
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
      }
    }
  }

  const taxableAmount = Math.max(0, subtotal - discount);
  const tax = taxableAmount * 0.0825;
  const isShippingWaived = subtotal > 500 || isFreeShippingCoupon;
  const shippingCost = isShippingWaived ? 0 : 15;
  const grandTotal = taxableAmount + tax + shippingCost;

  // Validation routines
  const validateShipping = () => {
    const errors: { [key: string]: string } = {};
    if (!shipping.fullName.trim()) errors.fullName = 'Full name is required';
    if (!shipping.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(shipping.email)) {
      errors.email = 'Invalid email address';
    }
    if (!shipping.address.trim()) errors.address = 'Street address is required';
    if (!shipping.city.trim()) errors.city = 'City is required';
    if (!shipping.zipCode.trim()) errors.zipCode = 'ZIP/Postal code is required';
    
    setShippingErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePayment = () => {
    const errors: { [key: string]: string } = {};
    
    // Clean spaces
    const cleanCard = payment.cardNumber.replace(/\s+/g, '');
    if (!cleanCard) {
      errors.cardNumber = 'Card number is required';
    } else if (cleanCard.length < 15 || cleanCard.length > 16) {
      errors.cardNumber = 'Card number must be 15 or 16 digits';
    }

    if (!payment.cardName.trim()) errors.cardName = 'Cardholder name is required';
    
    if (!payment.expiryDate.trim()) {
      errors.expiryDate = 'Required';
    } else if (!/^\d{2}\/\d{2}$/.test(payment.expiryDate)) {
      errors.expiryDate = 'Use MM/YY';
    }

    if (!payment.cvv.trim()) {
      errors.cvv = 'Required';
    } else if (payment.cvv.length < 3 || payment.cvv.length > 4) {
      errors.cvv = '3-4 digits';
    }

    setPaymentErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (validateShipping()) setStep(2);
    } else if (step === 2) {
      if (validatePayment()) {
        // Trigger completed orders actions
        setStep(3);
      }
    }
  };

  const handleBackStep = () => {
    setStep(prev => (prev > 1 ? prev - 1 : 1));
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').substring(0, 16);
    // Add spaces every 4 digits
    const formatted = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    setPayment(prev => ({ ...prev, cardNumber: formatted }));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let value = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (value.length > 2) {
      value = `${value.substring(0, 2)}/${value.substring(2)}`;
    }
    setPayment(prev => ({ ...prev, expiryDate: value }));
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').substring(0, 4);
    setPayment(prev => ({ ...prev, cvv: value }));
  };

  const handleFinishShopping = () => {
    onOrderCompleted(); // Clear parent shopping basket
    onClose(); // Close modal
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={step === 3 ? handleFinishShopping : onClose}
          className="fixed inset-0 bg-gray-950/50 backdrop-blur-xs"
        />

        {/* Form panel container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 26, stiffness: 320 }}
          className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden z-10 border border-gray-100"
        >
          {/* Header */}
          <div className="p-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
            <div>
              <h3 className="font-sans font-bold text-gray-900 text-lg">
                {step === 1 && 'Secure Checkout - Shipping Info'}
                {step === 2 && 'Secure Checkout - Secure Payment'}
                {step === 3 && 'Order Completed Successfully!'}
              </h3>
              <p className="text-xs text-indigo-600 font-medium mt-0.5">
                {step === 1 && 'Step 1 of 3: Provide Delivery Coordinates'}
                {step === 2 && 'Step 2 of 3: Authorized Credit Processing'}
                {step === 3 && `Invoice Identifier: ${orderNumber}`}
              </p>
            </div>
            {step !== 3 && (
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-900 hover:bg-gray-100 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Checkout Steps Progress Bar */}
          {step !== 3 && (
            <div className="bg-gray-100 h-1 w-full flex">
              <div 
                className="bg-indigo-600 h-full transition-all duration-300"
                style={{ width: step === 1 ? '50%' : '100%' }}
              />
            </div>
          )}

          {/* Content Area */}
          <div className="p-6 sm:p-8 max-h-[70vh] overflow-y-auto">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 15 }}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Full Name */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1.5">Full Name</label>
                      <input
                        type="text"
                        value={shipping.fullName}
                        onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                        placeholder="John Doe"
                        className={`w-full text-sm bg-gray-50/50 border rounded-xl py-2.5 px-3.5 focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                          shippingErrors.fullName ? 'border-rose-500' : 'border-gray-200'
                        }`}
                      />
                      {shippingErrors.fullName && (
                        <span className="text-[10px] text-rose-500 mt-1 block font-medium">{shippingErrors.fullName}</span>
                      )}
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1.5">Email Address</label>
                      <input
                        type="email"
                        value={shipping.email}
                        onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                        placeholder="johndoe@example.com"
                        className={`w-full text-sm bg-gray-50/50 border rounded-xl py-2.5 px-3.5 focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                          shippingErrors.email ? 'border-rose-500' : 'border-gray-200'
                        }`}
                      />
                      {shippingErrors.email && (
                        <span className="text-[10px] text-rose-500 mt-1 block font-medium">{shippingErrors.email}</span>
                      )}
                    </div>
                  </div>

                  {/* Street Address */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-500 mb-1.5">Street Address</label>
                    <input
                      type="text"
                      value={shipping.address}
                      onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                      placeholder="123 Silicon Valley Road, Apt 4"
                      className={`w-full text-sm bg-gray-50/50 border rounded-xl py-2.5 px-3.5 focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                        shippingErrors.address ? 'border-rose-500' : 'border-gray-200'
                      }`}
                    />
                    {shippingErrors.address && (
                      <span className="text-[10px] text-rose-500 mt-1 block font-medium">{shippingErrors.address}</span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {/* City */}
                    <div className="col-span-1">
                      <label className="block text-xs font-semibold text-gray-500 mb-1.5">City</label>
                      <input
                        type="text"
                        value={shipping.city}
                        onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                        placeholder="San Francisco"
                        className={`w-full text-sm bg-gray-50/50 border rounded-xl py-2.5 px-3.5 focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                          shippingErrors.city ? 'border-rose-500' : 'border-gray-200'
                        }`}
                      />
                      {shippingErrors.city && (
                        <span className="text-[10px] text-rose-500 mt-1 block font-medium">{shippingErrors.city}</span>
                      )}
                    </div>

                    {/* Zip Code */}
                    <div className="col-span-1">
                      <label className="block text-xs font-semibold text-gray-500 mb-1.5">ZIP Code</label>
                      <input
                        type="text"
                        value={shipping.zipCode}
                        onChange={(e) => setShipping({ ...shipping, zipCode: e.target.value })}
                        placeholder="94107"
                        className={`w-full text-sm bg-gray-50/50 border rounded-xl py-2.5 px-3.5 focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                          shippingErrors.zipCode ? 'border-rose-500' : 'border-gray-200'
                        }`}
                      />
                      {shippingErrors.zipCode && (
                        <span className="text-[10px] text-rose-500 mt-1 block font-medium">{shippingErrors.zipCode}</span>
                      )}
                    </div>

                    {/* Country Selector */}
                    <div className="col-span-2 sm:col-span-1">
                      <label className="block text-xs font-semibold text-gray-500 mb-1.5">Country</label>
                      <select
                        value={shipping.country}
                        onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                        className="w-full text-sm bg-gray-50/50 border border-gray-200 rounded-xl py-2.5 px-3 cursor-pointer focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all"
                      >
                        {COUNTRIES.map((c) => (
                          <option key={c.code} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Guaranteed Safe Banner */}
                  <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 flex items-center gap-3 mt-4">
                    <ShieldCheck className="w-5 h-5 text-indigo-600 flex-shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-indigo-900">Encrypted Delivery Verification</p>
                      <p className="text-[10px] text-indigo-700/80 mt-0.5">Your address details are fully encrypted and transmitted directly to trusted local carrier routes.</p>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0, x: 15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -15 }}
                  className="space-y-6"
                >
                  {/* LIVE CREDIT CARD VIEW */}
                  <div className="relative w-full h-44 bg-gradient-to-br from-indigo-700 via-indigo-600 to-indigo-900 rounded-2xl shadow-xl p-6 text-white overflow-hidden flex flex-col justify-between max-w-sm mx-auto">
                    {/* Decorative chip */}
                    <div className="absolute right-0 bottom-0 top-0 left-2/3 bg-white/5 skew-x-12 pointer-events-none" />
                    
                    <div className="flex justify-between items-start">
                      <div className="flex flex-col">
                        <span className="text-[9px] font-mono tracking-widest uppercase opacity-75">Secure Electronic</span>
                        <span className="font-sans font-bold text-base tracking-tight">aadhi Store Premium</span>
                      </div>
                      <div className="w-10 h-6 bg-white/10 rounded-md backdrop-blur-xs border border-white/20 flex items-center justify-center">
                        <span className="font-sans font-bold text-[10px] text-white tracking-widest">VISA</span>
                      </div>
                    </div>

                    {/* Card Number display */}
                    <div className="font-mono text-lg sm:text-xl tracking-widest py-3 font-semibold text-center text-white/95 drop-shadow-sm">
                      {payment.cardNumber || '•••• •••• •••• ••••'}
                    </div>

                    <div className="flex justify-between items-end">
                      <div className="flex flex-col">
                        <span className="text-[8px] font-mono tracking-widest uppercase opacity-60">Card Holder</span>
                        <span className="font-mono text-xs font-bold uppercase tracking-wider truncate max-w-[180px]">
                          {payment.cardName || 'JOHN DOE'}
                        </span>
                      </div>
                      <div className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <span className="text-[8px] font-mono tracking-widest uppercase opacity-60">Expires</span>
                          <span className="font-mono text-xs font-bold">{payment.expiryDate || 'MM/YY'}</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <span className="text-[8px] font-mono tracking-widest uppercase opacity-60">CVV</span>
                          <span className="font-mono text-xs font-bold">{payment.cvv || '•••'}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Inputs */}
                  <div className="space-y-4">
                    {/* Cardholder name */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1.5">Cardholder Name</label>
                      <input
                        type="text"
                        value={payment.cardName}
                        onChange={(e) => setPayment({ ...payment, cardName: e.target.value })}
                        placeholder="John Doe"
                        className={`w-full text-sm bg-gray-50/50 border rounded-xl py-2.5 px-3.5 focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                          paymentErrors.cardName ? 'border-rose-500' : 'border-gray-200'
                        }`}
                      />
                      {paymentErrors.cardName && (
                        <span className="text-[10px] text-rose-500 mt-1 block font-medium">{paymentErrors.cardName}</span>
                      )}
                    </div>

                    {/* Card Number */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-500 mb-1.5">Card Number</label>
                      <input
                        type="text"
                        value={payment.cardNumber}
                        onChange={handleCardNumberChange}
                        placeholder="4111 2222 3333 4444"
                        className={`w-full text-sm font-mono bg-gray-50/50 border rounded-xl py-2.5 px-3.5 focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                          paymentErrors.cardNumber ? 'border-rose-500' : 'border-gray-200'
                        }`}
                      />
                      {paymentErrors.cardNumber && (
                        <span className="text-[10px] text-rose-500 mt-1 block font-medium">{paymentErrors.cardNumber}</span>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      {/* Expiration Date */}
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1.5">Expiration Date</label>
                        <input
                          type="text"
                          value={payment.expiryDate}
                          onChange={handleExpiryChange}
                          placeholder="MM/YY"
                          className={`w-full text-sm font-mono bg-gray-50/50 border rounded-xl py-2.5 px-3.5 text-center focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                            paymentErrors.expiryDate ? 'border-rose-500' : 'border-gray-200'
                          }`}
                        />
                        {paymentErrors.expiryDate && (
                          <span className="text-[10px] text-rose-500 mt-1 block font-medium">{paymentErrors.expiryDate}</span>
                        )}
                      </div>

                      {/* CVV */}
                      <div>
                        <label className="block text-xs font-semibold text-gray-500 mb-1.5">CVV / CVN</label>
                        <input
                          type="password"
                          value={payment.cvv}
                          onChange={handleCvvChange}
                          placeholder="•••"
                          className={`w-full text-sm font-mono bg-gray-50/50 border rounded-xl py-2.5 px-3.5 text-center focus:bg-white focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 transition-all ${
                            paymentErrors.cvv ? 'border-rose-500' : 'border-gray-200'
                          }`}
                        />
                        {paymentErrors.cvv && (
                          <span className="text-[10px] text-rose-500 mt-1 block font-medium">{paymentErrors.cvv}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step-3"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-6"
                >
                  {/* Printable Invoice receipt */}
                  <div id="printable-invoice" className="bg-white border border-gray-100 rounded-3xl p-6 shadow-sm space-y-4">
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                      <div>
                        <span className="text-xs font-mono font-bold text-indigo-600 uppercase tracking-widest">aadhi Store Purchase Receipt</span>
                        <h4 className="font-sans font-bold text-gray-900 text-lg sm:text-xl tracking-tight">Order Confirmed!</h4>
                        <span className="text-[11px] text-gray-400 font-mono mt-0.5 block">Placed on {new Date().toLocaleDateString()}</span>
                      </div>
                      <div className="text-emerald-500">
                        <CheckCircle2 className="w-12 h-12 fill-emerald-50" />
                      </div>
                    </div>

                    {/* Order progress route tracker */}
                    <div className="py-2.5 bg-gray-50/50 rounded-2xl border border-gray-100/50 p-4">
                      <p className="text-[11px] font-mono font-bold text-gray-400 uppercase tracking-wider mb-3">Live Delivery Status</p>
                      <div className="flex items-center justify-between relative">
                        <div className="absolute left-3 right-3 top-1/2 h-0.5 bg-gray-200 -translate-y-1/2 -z-0" />
                        <div className="absolute left-3 w-1/3 top-1/2 h-0.5 bg-indigo-500 -translate-y-1/2 -z-0" />
                        
                        <div className="z-10 bg-white p-1 rounded-full border-2 border-indigo-600 flex flex-col items-center">
                          <span className="w-3.5 h-3.5 rounded-full bg-indigo-600" />
                          <span className="text-[9px] font-bold text-indigo-700 mt-1.5">Confirmed</span>
                        </div>
                        <div className="z-10 bg-white p-1 rounded-full border-2 border-indigo-400 flex flex-col items-center">
                          <span className="w-3.5 h-3.5 rounded-full bg-indigo-400 animate-pulse" />
                          <span className="text-[9px] font-bold text-indigo-500 mt-1.5">Packaging</span>
                        </div>
                        <div className="z-10 bg-white p-1 rounded-full border-2 border-gray-200 flex flex-col items-center">
                          <span className="w-3.5 h-3.5 rounded-full bg-gray-200" />
                          <span className="text-[9px] font-bold text-gray-400 mt-1.5">Shipped</span>
                        </div>
                        <div className="z-10 bg-white p-1 rounded-full border-2 border-gray-200 flex flex-col items-center">
                          <span className="w-3.5 h-3.5 rounded-full bg-gray-200" />
                          <span className="text-[9px] font-bold text-gray-400 mt-1.5">Arrived</span>
                        </div>
                      </div>
                    </div>

                    {/* Customer Info summary */}
                    <div className="grid grid-cols-2 gap-4 text-xs font-sans border-b border-gray-100 pb-4">
                      <div>
                        <span className="block text-gray-400 font-mono text-[10px] font-bold uppercase tracking-wider mb-0.5">Shipping Destination</span>
                        <strong className="text-gray-800 font-bold block">{shipping.fullName}</strong>
                        <span className="text-gray-500 block leading-relaxed">
                          {shipping.address}, {shipping.city}, {shipping.zipCode}, {shipping.country}
                        </span>
                      </div>
                      <div>
                        <span className="block text-gray-400 font-mono text-[10px] font-bold uppercase tracking-wider mb-0.5">Contact & billing</span>
                        <span className="text-gray-700 block">{shipping.email}</span>
                        <span className="text-gray-500 font-mono text-[11px] block mt-1">Visa Ending in •••• {payment.cardNumber.slice(-4)}</span>
                      </div>
                    </div>

                    {/* Item list */}
                    <div className="space-y-2 border-b border-gray-100 pb-4">
                      <span className="block text-gray-400 font-mono text-[10px] font-bold uppercase tracking-wider mb-1">Purchased Products</span>
                      {cartItems.map((item) => (
                        <div key={item.product.id} className="flex justify-between items-center text-xs">
                          <div className="flex-1 min-w-0 pr-4">
                            <span className="font-sans font-bold text-gray-800 truncate block">
                              {item.product.name}
                            </span>
                            <span className="text-[10px] text-gray-400 block font-mono">
                              Qty: {item.quantity} | Finish: {item.selectedColor || 'Standard'}
                            </span>
                          </div>
                          <span className="font-mono font-bold text-gray-900">
                            {formatPrice(item.product.price * item.quantity)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Detailed Math calculation list */}
                    <div className="space-y-1.5 text-xs">
                      <div className="flex justify-between text-gray-500">
                        <span>Items Subtotal</span>
                        <span className="font-mono">{formatPrice(subtotal)}</span>
                      </div>
                      {appliedCoupon && (
                        <div className="flex justify-between text-emerald-600 font-medium">
                          <span>Applied Coupon ({appliedCoupon.code})</span>
                          <span className="font-mono">
                            -{appliedCoupon.code === 'FREESHIP' ? 'Free Shipping' : formatPrice(discount)}
                          </span>
                        </div>
                      )}
                      <div className="flex justify-between text-gray-500">
                        <span>Sales Tax (8.25%)</span>
                        <span className="font-mono">{formatPrice(tax)}</span>
                      </div>
                      <div className="flex justify-between text-gray-500">
                        <span>Secure Shipping Carrier</span>
                        <span className="font-mono">{shippingCost === 0 ? 'FREE' : formatPrice(shippingCost)}</span>
                      </div>
                      <div className="flex justify-between items-baseline pt-2.5 border-t border-gray-100 font-sans">
                        <span className="font-bold text-gray-950">Total Amount Charged</span>
                        <span className="text-base font-black text-indigo-600 font-mono">
                          {formatPrice(grandTotal)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Print invoice disclaimer */}
                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    <button
                      onClick={handlePrint}
                      className="w-full sm:w-1/2 flex items-center justify-center gap-1.5 py-3 border border-gray-200 text-gray-700 hover:bg-gray-50 font-bold rounded-2xl text-xs sm:text-sm cursor-pointer transition-all"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Print Official Invoice</span>
                    </button>
                    <button
                      onClick={handleFinishShopping}
                      className="w-full sm:w-1/2 flex items-center justify-center gap-1.5 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl text-xs sm:text-sm shadow-md shadow-indigo-100 hover:shadow-lg transition-all cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Finish & Continue Shopping</span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Actions Footer */}
          {step !== 3 && (
            <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex justify-between gap-3">
              {step === 1 ? (
                <button
                  onClick={onClose}
                  className="py-3 px-5 text-gray-500 hover:text-gray-900 font-bold text-xs sm:text-sm rounded-xl cursor-pointer hover:bg-gray-100 transition-all"
                >
                  Cancel
                </button>
              ) : (
                <button
                  onClick={handleBackStep}
                  className="flex items-center gap-1.5 py-3 px-5 text-gray-600 hover:text-gray-900 font-bold text-xs sm:text-sm rounded-xl cursor-pointer hover:bg-gray-100 transition-all"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Back</span>
                </button>
              )}

              <button
                onClick={handleNextStep}
                className="flex items-center gap-1.5 py-3 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-indigo-100 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                <span>{step === 1 ? 'Proceed to Payment' : 'Complete Secured Checkout'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
