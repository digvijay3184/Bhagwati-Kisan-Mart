'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

export default function CartPage() {
  const router = useRouter();
  const { items, updateQuantity, removeFromCart, subtotal, deliveryFee, total, freeDeliveryThreshold, amountNeededForFreeDelivery } = useCart();
  const { isAuthenticated, openLoginModal } = useAuth();

  const handleCheckoutProceed = () => {
    if (!isAuthenticated) {
      openLoginModal('/checkout');
    } else {
      router.push('/checkout');
    }
  };

  const freeDeliveryProgress = Math.min(100, Math.round((subtotal / freeDeliveryThreshold) * 100));

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-margin-desktop py-space-lg flex flex-col gap-space-lg mobile-nav-clearance">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-label-sm text-on-surface-variant">
          <Link href="/" className="hover:text-primary">होम</Link>
          <span>/</span>
          <span className="text-primary font-bold">शॉपिंग कार्ट (Shopping Cart)</span>
        </div>

        <h1 className="font-headline-xl text-2xl md:text-3xl text-on-surface font-bold">
          आपकी शॉपिंग कार्ट ({items.length} उत्पाद)
        </h1>

        {items.length === 0 ? (
          <div className="p-16 text-center bg-surface-container-lowest rounded-2xl border border-outline-variant/30 flex flex-col items-center justify-center my-8">
            <span className="material-symbols-outlined text-6xl text-outline mb-3">shopping_cart</span>
            <h2 className="font-headline-md text-xl font-bold text-on-surface">आपकी कार्ट अभी खाली है</h2>
            <p className="font-body-sm text-on-surface-variant mt-1 max-w-md">
              दवा, बीज व खाद की सूची से उत्पाद जोड़ें और सीधे डिपो अथवा गाँव डिलीवरी पर मंगाएं।
            </p>
            <Link
              href="/products"
              className="mt-6 px-6 py-2.5 bg-primary text-on-primary hover:bg-primary-container rounded-xl font-label-md font-bold transition-all shadow"
            >
              कैटलॉग देखें (Browse Products)
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Cart Items List */}
            <div className="lg:col-span-8 flex flex-col gap-4">
              {/* Free Delivery Banner */}
              <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 shadow-sm flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-label-md">
                  <span className="flex items-center gap-1.5 text-primary font-bold">
                    <span className="material-symbols-outlined text-[18px]">local_shipping</span>
                    {amountNeededForFreeDelivery === 0 ? (
                      'बधाई! आपको निःशुल्क गाँव डिलीवरी मिलेगी!'
                    ) : (
                      `मुफ्त डिलीवरी हेतु ₹${amountNeededForFreeDelivery} का सामान और जोड़ें`
                    )}
                  </span>
                  <span className="font-code-md text-on-surface-variant">
                    {freeDeliveryProgress}% पूर्ण
                  </span>
                </div>
                <div className="w-full h-2 bg-surface-container-low rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-300"
                    style={{ width: `${freeDeliveryProgress}%` }}
                  />
                </div>
              </div>

              {/* Items List */}
              <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/30 shadow-sm divide-y divide-surface-container overflow-hidden">
                {items.map(({ product, quantity }) => {
                  const imageSrc =
                    product.imageUrls && product.imageUrls.length > 0
                      ? product.imageUrls[0]
                      : 'https://placehold.co/200x200/png?text=' + encodeURIComponent(product.name);

                  return (
                    <div key={product.id} className="p-4 sm:p-6 flex flex-col sm:flex-row gap-4">
                      {/* Product Image */}
                      <div className="w-24 h-24 sm:w-28 sm:h-28 bg-surface-container-low rounded-xl p-2 shrink-0 flex items-center justify-center border border-outline-variant/20">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imageSrc}
                          alt={product.name}
                          className="max-h-full max-w-full object-contain mix-blend-multiply"
                        />
                      </div>

                      {/* Info & Quantity */}
                      <div className="flex-1 flex flex-col justify-between gap-2">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                          <div>
                            <span className="font-code-md text-[11px] bg-surface-container-low px-1.5 py-0.5 rounded text-on-surface-variant font-bold">
                              {product.brand} • {product.category.toUpperCase()}
                            </span>
                            <h3 className="font-headline-md text-base sm:text-lg font-bold text-on-surface mt-1">
                              {product.name}
                            </h3>
                            <div className="text-xs text-primary font-bold mt-0.5">
                              उपलब्ध स्टॉक: {product.stockQty} नग
                            </div>
                          </div>

                          <div className="text-left sm:text-right">
                            <span className="font-price-hero text-xl font-bold text-primary">
                              ₹{product.price * quantity}
                            </span>
                            <div className="text-xs text-on-surface-variant">
                              (₹{product.price} / इकाई)
                            </div>
                          </div>
                        </div>

                        {/* Quantity Stepper & Remove */}
                        <div className="flex items-center justify-between pt-2 border-t border-surface-container">
                          <div className="flex items-center bg-surface-container-low rounded-lg p-1 border border-outline-variant/30">
                            <button
                              onClick={() => updateQuantity(product.id, quantity - 1)}
                              className="w-10 h-10 sm:w-8 sm:h-8 rounded bg-surface-container-lowest text-on-surface flex items-center justify-center font-bold hover:bg-surface-container-high transition-colors active:scale-95"
                            >
                              -
                            </button>
                            <span className="w-10 text-center font-headline-md text-sm font-bold text-on-surface">
                              {quantity}
                            </span>
                            <button
                              onClick={() => updateQuantity(product.id, quantity + 1)}
                              disabled={quantity >= product.stockQty}
                              className="w-10 h-10 sm:w-8 sm:h-8 rounded bg-surface-container-lowest text-on-surface flex items-center justify-center font-bold disabled:opacity-30 hover:bg-surface-container-high transition-colors active:scale-95"
                            >
                              +
                            </button>
                          </div>

                          <button
                            onClick={() => removeFromCart(product.id)}
                            className="min-h-[44px] px-2 text-error hover:underline font-label-sm text-xs flex items-center gap-1 active:opacity-75"
                          >
                            <span className="material-symbols-outlined text-[18px]">delete</span>
                            हटाएं (Remove)
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Order Summary Card */}
            <div className="lg:col-span-4 bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-sm flex flex-col gap-4 sticky top-24">
              <h2 className="font-headline-md text-lg font-bold text-on-surface pb-3 border-b border-surface-container">
                ऑर्डर सारांश (Order Summary)
              </h2>

              <div className="flex flex-col gap-2.5 text-sm">
                <div className="flex items-center justify-between text-on-surface-variant">
                  <span>उप-योग (Subtotal):</span>
                  <span className="font-bold text-on-surface">₹{subtotal}</span>
                </div>

                <div className="flex items-center justify-between text-on-surface-variant">
                  <span>डिलीवरी शुल्क:</span>
                  <span className={`font-bold ${deliveryFee === 0 ? 'text-primary' : 'text-on-surface'}`}>
                    {deliveryFee === 0 ? 'मुफ्त (FREE)' : `₹${deliveryFee}`}
                  </span>
                </div>

                <div className="flex items-center justify-between text-on-surface-variant">
                  <span>जीएसटी (GST 18%/5%):</span>
                  <span className="font-code-md text-xs text-primary font-bold">शामिल है (Included)</span>
                </div>

                <div className="pt-3 border-t border-surface-container flex items-baseline justify-between">
                  <span className="font-headline-md text-base font-bold text-on-surface">कुल भुगतान राशि:</span>
                  <span className="font-price-hero text-2xl font-bold text-primary font-price-hero">
                    ₹{total}
                  </span>
                </div>
              </div>

              {/* Trust Badge */}
              <div className="bg-surface-container-low p-3 rounded-xl text-xs text-on-surface-variant flex items-center gap-2">
                <span className="material-symbols-outlined text-primary text-[20px] shrink-0">payments</span>
                <span>केवल डिलीवरी या डिपो उठाव पर भुगतान (Cash/UPI on Delivery • 0% Advance)</span>
              </div>

              {/* Checkout Button */}
              <button
                id="cart-checkout-proceed-btn"
                onClick={handleCheckoutProceed}
                className="w-full h-12 bg-primary text-on-primary hover:bg-primary-container rounded-xl font-label-lg font-bold flex items-center justify-center gap-2 shadow transition-all active:scale-[0.98]"
              >
                <span>चेकआउट करें (Proceed to Checkout)</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </button>

              <Link
                href="/products"
                className="text-center text-xs text-on-surface-variant hover:text-primary transition-colors font-label-sm"
              >
                ← और उत्पाद जोड़ें (Continue Shopping)
              </Link>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
