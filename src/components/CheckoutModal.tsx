import React, { useState } from 'react';
import { useShop } from '../context/ShopContext';
import { ShippingAddress } from '../types';
import { createRazorpayOrder, verifyRazorpayPayment, createOrder } from '../lib/api';
import confetti from 'canvas-confetti';
import {
  X,
  CheckCircle2,
  CreditCard,
  Truck,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Lock,
  Building,
  Smartphone,
  Check
} from 'lucide-react';

export const CheckoutModal: React.FC = () => {
  const {
    cart,
    clearCart,
    isCheckoutOpen,
    closeCheckout,
    openTracking,
    cartSubtotal,
    cartTax,
    user,
    addToast
  } = useShop();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Address State
  const [address, setAddress] = useState<ShippingAddress>(() => ({
    fullName: user?.defaultAddress?.fullName || user?.displayName || 'Kishu Sharma',
    phone: user?.defaultAddress?.phone || '+1 (555) 349-2810',
    street: user?.defaultAddress?.street || '742 Evergreen Terrace, Suite 400',
    city: user?.defaultAddress?.city || 'San Francisco',
    state: user?.defaultAddress?.state || 'CA',
    postalCode: user?.defaultAddress?.postalCode || '94107',
    country: user?.defaultAddress?.country || 'United States'
  }));

  // Step 2: Shipping Option
  const [shippingMethod, setShippingMethod] = useState<'Standard' | 'Express' | 'Priority'>('Express');

  // Step 3: Payment Rail & Details
  const [paymentRail, setPaymentRail] = useState<'card' | 'upi' | 'netbanking'>('card');
  const [cardNumber, setCardNumber] = useState('4111 2222 3333 4444');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvv, setCardCvv] = useState('888');
  const [cardHolder, setCardHolder] = useState('Kishu Sharma');
  const [upiId, setUpiId] = useState('kishu@oksbi');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  // Processing state & Completed Order
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedOrderId, setCompletedOrderId] = useState<string>('');

  if (!isCheckoutOpen) return null;

  const shippingCost =
    shippingMethod === 'Standard'
      ? cartSubtotal >= 50
        ? 0
        : 9.99
      : shippingMethod === 'Express'
      ? 9.99
      : 19.99;

  const totalAmount = Math.round((cartSubtotal + shippingCost + cartTax) * 100) / 100;

  const isAddressValid =
    address.fullName.trim() &&
    address.phone.trim() &&
    address.street.trim() &&
    address.city.trim() &&
    address.state.trim() &&
    address.postalCode.trim();

  const handleExecutePayment = async () => {
    setIsProcessing(true);
    try {
      // 1. Create Razorpay Test Order on backend
      const rzpOrder = await createRazorpayOrder(totalAmount, 'USD');

      // 2. Simulate Razorpay payment modal authorization delay
      await new Promise(resolve => setTimeout(resolve, 1400));

      const fakePaymentId = `pay_rzp_${Date.now()}`;
      const fakeSignature = `sig_rzp_${Math.random().toString(36).substring(2)}`;

      // 3. Verify Razorpay test signature on backend
      await verifyRazorpayPayment({
        razorpay_order_id: rzpOrder.id,
        razorpay_payment_id: fakePaymentId,
        razorpay_signature: fakeSignature
      });

      // 4. Create final Order document
      const orderPayload = {
        userId: user?.id || 'usr-guest',
        customerName: address.fullName,
        customerEmail: user?.email || 'customer@shopnex.com',
        items: cart.map(item => ({
          productId: item.product.id,
          title: item.product.title,
          price: item.product.price,
          quantity: item.quantity,
          imageUrl: item.product.imageUrl,
          selectedColor: item.selectedColor,
          selectedSize: item.selectedSize
        })),
        shippingAddress: address,
        shippingMethod,
        subtotal: cartSubtotal,
        tax: cartTax,
        shippingFee: shippingCost,
        total: totalAmount,
        paymentId: fakePaymentId,
        paymentMethod: paymentRail
      };

      const placed = await createOrder(orderPayload);
      setCompletedOrderId(placed.id);
      setStep(4);
      clearCart();

      // Trigger Celebration Confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {
        // Fallback if canvas-confetti is not loaded
      }

      addToast('Order Confirmed!', `Order ${placed.id} successfully authorized with Razorpay.`, 'success');
    } catch (err: any) {
      console.error(err);
      addToast('Payment Failed', err.message || 'Razorpay test transaction could not be completed', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden relative flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-orange-500 text-white flex items-center justify-center font-black text-sm">
              N
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-900">SHOPNEX Express Checkout</h2>
              <p className="text-[11px] text-slate-500">Razorpay Test Payment Mode · 256-Bit SSL</p>
            </div>
          </div>
          <button
            onClick={closeCheckout}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-200 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stepper Progress Indicator */}
        {step < 4 && (
          <div className="px-6 py-3 bg-white border-b border-slate-100 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[11px] ${step >= 1 ? 'bg-orange-500 text-white' : 'bg-slate-200 text-slate-600'}`}>1</span>
              <span className={step === 1 ? 'font-bold text-slate-900' : 'text-slate-500'}>Shipping Address</span>
            </div>
            <span className="text-slate-300">——</span>
            <div className="flex items-center gap-2">
              <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[11px] ${step >= 2 ? 'bg-orange-500 text-white' : 'bg-slate-200 text-slate-600'}`}>2</span>
              <span className={step === 2 ? 'font-bold text-slate-900' : 'text-slate-500'}>Delivery Method</span>
            </div>
            <span className="text-slate-300">——</span>
            <div className="flex items-center gap-2">
              <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[11px] ${step >= 3 ? 'bg-orange-500 text-white' : 'bg-slate-200 text-slate-600'}`}>3</span>
              <span className={step === 3 ? 'font-bold text-slate-900' : 'text-slate-500'}>Razorpay Payment</span>
            </div>
          </div>
        )}

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* STEP 1: SHIPPING ADDRESS */}
          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Truck className="w-4 h-4 text-orange-500" />
                <span>Enter Delivery Address</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Full Recipient Name</label>
                  <input
                    type="text"
                    value={address.fullName}
                    onChange={e => setAddress({ ...address, fullName: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="e.g. John Doe"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={address.phone}
                    onChange={e => setAddress({ ...address, phone: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="e.g. +1 (555) 000-0000"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-semibold text-slate-700 block mb-1">Street Address</label>
                  <input
                    type="text"
                    value={address.street}
                    onChange={e => setAddress({ ...address, street: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    placeholder="Apartment, suite, unit, building, floor, etc."
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">City</label>
                  <input
                    type="text"
                    value={address.city}
                    onChange={e => setAddress({ ...address, city: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">State / Province</label>
                  <input
                    type="text"
                    value={address.state}
                    onChange={e => setAddress({ ...address, state: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Postal Code</label>
                  <input
                    type="text"
                    value={address.postalCode}
                    onChange={e => setAddress({ ...address, postalCode: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 block mb-1">Country</label>
                  <input
                    type="text"
                    value={address.country}
                    onChange={e => setAddress({ ...address, country: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: DELIVERY SPEED */}
          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Select Delivery Method</h3>

              <div className="space-y-3">
                <label
                  onClick={() => setShippingMethod('Standard')}
                  className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                    shippingMethod === 'Standard' ? 'border-orange-500 bg-orange-50/50 ring-1 ring-orange-500' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input type="radio" checked={shippingMethod === 'Standard'} onChange={() => {}} className="text-orange-600 focus:ring-orange-500" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Standard Ground Delivery (3–5 Business Days)</h4>
                      <p className="text-[11px] text-slate-500">Reliable carbon-neutral carrier dispatch</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-900 tabular-nums">
                    {cartSubtotal >= 50 ? <span className="text-emerald-600 font-extrabold">FREE</span> : '$9.99'}
                  </span>
                </label>

                <label
                  onClick={() => setShippingMethod('Express')}
                  className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                    shippingMethod === 'Express' ? 'border-orange-500 bg-orange-50/50 ring-1 ring-orange-500' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input type="radio" checked={shippingMethod === 'Express'} onChange={() => {}} className="text-orange-600 focus:ring-orange-500" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Express 2-Day Priority Air</h4>
                      <p className="text-[11px] text-slate-500">Fast tracking with doorstep delivery window</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-900 tabular-nums">$9.99</span>
                </label>

                <label
                  onClick={() => setShippingMethod('Priority')}
                  className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all ${
                    shippingMethod === 'Priority' ? 'border-orange-500 bg-orange-50/50 ring-1 ring-orange-500' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input type="radio" checked={shippingMethod === 'Priority'} onChange={() => {}} className="text-orange-600 focus:ring-orange-500" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">Priority Overnight Guaranteed</h4>
                      <p className="text-[11px] text-slate-500">Delivered by 10:30 AM next business day</p>
                    </div>
                  </div>
                  <span className="text-xs font-bold text-slate-900 tabular-nums">$19.99</span>
                </label>
              </div>

              {/* Delivery Destination Summary */}
              <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-600 border border-slate-200">
                <strong>Delivering to:</strong> {address.fullName}, {address.street}, {address.city}, {address.state} {address.postalCode}
              </div>
            </div>
          )}

          {/* STEP 3: RAZORPAY TEST PAYMENT */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="flex items-center justify-between p-3.5 bg-blue-50/80 rounded-xl border border-blue-200">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-blue-600" />
                  <div>
                    <h4 className="text-xs font-bold text-blue-900">Razorpay Test Gateway Mode</h4>
                    <p className="text-[11px] text-blue-700">Simulate secure payments with sample test card credentials.</p>
                  </div>
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider bg-blue-600 text-white px-2 py-0.5 rounded">
                  Sandbox Active
                </span>
              </div>

              {/* Payment Rail Tabs */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentRail('card')}
                  className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                    paymentRail === 'card'
                      ? 'border-orange-500 bg-orange-50 text-orange-900 ring-1 ring-orange-500'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <CreditCard className="w-4 h-4 text-orange-600" />
                  <span>Credit / Debit Card</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentRail('upi')}
                  className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                    paymentRail === 'upi'
                      ? 'border-orange-500 bg-orange-50 text-orange-900 ring-1 ring-orange-500'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Smartphone className="w-4 h-4 text-orange-600" />
                  <span>Instant UPI / VPA</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentRail('netbanking')}
                  className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                    paymentRail === 'netbanking'
                      ? 'border-orange-500 bg-orange-50 text-orange-900 ring-1 ring-orange-500'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Building className="w-4 h-4 text-orange-600" />
                  <span>NetBanking</span>
                </button>
              </div>

              {/* Rail 1: Test Card Input */}
              {paymentRail === 'card' && (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Card Number (Razorpay Test Mode)</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={e => setCardNumber(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2.5 font-mono focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">Expiry Date</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={e => setCardExpiry(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg p-2.5 font-mono focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-slate-700 block mb-1">CVV / CVC</label>
                      <input
                        type="password"
                        maxLength={4}
                        value={cardCvv}
                        onChange={e => setCardCvv(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg p-2.5 font-mono focus:outline-none focus:ring-2 focus:ring-orange-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Cardholder Name</label>
                    <input
                      type="text"
                      value={cardHolder}
                      onChange={e => setCardHolder(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500"
                    />
                  </div>
                </div>
              )}

              {/* Rail 2: UPI Input */}
              {paymentRail === 'upi' && (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Virtual Payment Address (VPA / UPI ID)</label>
                    <input
                      type="text"
                      value={upiId}
                      onChange={e => setUpiId(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2.5 font-mono focus:outline-none focus:ring-2 focus:ring-orange-500"
                      placeholder="username@bank"
                    />
                  </div>
                  <p className="text-[11px] text-slate-500">
                    A test push notification prompt will be simulated automatically upon submission.
                  </p>
                </div>
              )}

              {/* Rail 3: NetBanking */}
              {paymentRail === 'netbanking' && (
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700 block mb-1">Select Bank</label>
                    <select
                      value={selectedBank}
                      onChange={e => setSelectedBank(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-orange-500 cursor-pointer"
                    >
                      <option>HDFC Bank</option>
                      <option>State Bank of India</option>
                      <option>ICICI Bank</option>
                      <option>Axis Bank</option>
                      <option>JPMorgan Chase & Co.</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Order Amount Review Box */}
              <div className="p-4 bg-slate-100 rounded-xl space-y-2 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Cart Items ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
                  <span className="font-semibold tabular-nums">${cartSubtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping ({shippingMethod})</span>
                  <span className="font-semibold tabular-nums">
                    {shippingCost === 0 ? <strong className="text-emerald-600">FREE</strong> : `$${shippingCost.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Estimated Tax</span>
                  <span className="font-semibold tabular-nums">${cartTax.toFixed(2)}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between text-sm font-black text-slate-900">
                  <span>Grand Total to Authorize</span>
                  <span className="text-base text-orange-600 tabular-nums">${totalAmount.toFixed(2)}</span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: ORDER CONFIRMATION & RECEIPT */}
          {step === 4 && (
            <div className="text-center py-6 space-y-6">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
                <Check className="w-8 h-8 stroke-[3]" />
              </div>

              <div>
                <h3 className="text-2xl font-black text-slate-900">Order Confirmed!</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Thank you, <strong>{address.fullName}</strong>. Your payment was verified through the Razorpay Test Gateway.
                </p>
                <div className="inline-block mt-3 bg-slate-100 border border-slate-300 text-slate-900 font-mono text-xs px-3 py-1 rounded-md">
                  Order Code: <strong>#{completedOrderId || 'NX-8492'}</strong>
                </div>
              </div>

              {/* Order Receipt Details */}
              <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 text-left text-xs space-y-2">
                <div className="flex justify-between text-slate-600">
                  <span>Estimated Arrival:</span>
                  <span className="font-bold text-slate-900">3–5 Business Days</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Payment Gateway:</span>
                  <span className="font-bold text-slate-900">Razorpay (Test Mode Captured)</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Destination:</span>
                  <span className="font-bold text-slate-900">{address.street}, {address.city}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Total Amount Paid:</span>
                  <span className="font-extrabold text-orange-600 tabular-nums">${totalAmount.toFixed(2)}</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    closeCheckout();
                    openTracking(completedOrderId);
                  }}
                  className="w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white font-extrabold px-6 py-3 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Track Order in Real-Time
                </button>

                <button
                  onClick={closeCheckout}
                  className="w-full sm:w-auto bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold px-6 py-3 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        {step < 4 && (
          <div className="p-4 sm:p-6 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            {step > 1 ? (
              <button
                onClick={() => setStep((step - 1) as any)}
                className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            ) : (
              <div />
            )}

            {step === 1 && (
              <button
                onClick={() => setStep(2)}
                disabled={!isAddressValid}
                className="bg-orange-500 hover:bg-orange-600 disabled:bg-slate-300 text-white font-extrabold px-6 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer"
              >
                <span>Continue to Shipping</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {step === 2 && (
              <button
                onClick={() => setStep(3)}
                className="bg-orange-500 hover:bg-orange-600 text-white font-extrabold px-6 py-2.5 rounded-xl text-xs flex items-center gap-2 transition-all cursor-pointer"
              >
                <span>Continue to Payment</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {step === 3 && (
              <button
                onClick={handleExecutePayment}
                disabled={isProcessing}
                className="bg-orange-500 hover:bg-orange-600 disabled:bg-slate-400 text-white font-extrabold px-6 py-3 rounded-xl text-xs flex items-center gap-2 transition-all shadow-md shadow-orange-500/20 cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>{isProcessing ? 'Authorizing via Razorpay...' : `Pay $${totalAmount.toFixed(2)} (Test Mode)`}</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
