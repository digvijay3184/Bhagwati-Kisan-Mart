'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { ordersApi } from '../../lib/api/orders';
import { usersApi } from '../../lib/api/users';
import { FulfillmentType, UserProfile } from '../../lib/api/types';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, isLoaded, subtotal, deliveryFee, total, clearCart } = useCart();
  const { user, isAuthenticated, openLoginModal } = useAuth();

  const [fulfillmentType, setFulfillmentType] = useState<FulfillmentType>('delivery');
  const [village, setVillage] = useState('');
  const [landmark, setLandmark] = useState('');
  const [pincode, setPincode] = useState('247451');
  const [district, setDistrict] = useState('Saharanpur');
  const [farmerName, setFarmerName] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const isOrderPlaced = useRef(false);

  // Pre-fill profile address if available
  useEffect(() => {
    if (isAuthenticated) {
      usersApi
        .getProfile()
        .then((profile: UserProfile) => {
          if (profile.name) setFarmerName(profile.name);
          if (profile.address) setVillage(profile.address);
          if (profile.pincode) setPincode(profile.pincode);
          if (profile.district) setDistrict(profile.district);
        })
        .catch(() => {});
    }
  }, [isAuthenticated]);

  // If cart is empty, redirect to /products once loaded (unless order was just placed)
  useEffect(() => {
    if (isLoaded && items.length === 0 && !isOrderPlaced.current) {
      router.push('/products');
    }
  }, [isLoaded, items, router]);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!isAuthenticated) {
      openLoginModal('/checkout');
      return;
    }

    if (fulfillmentType === 'delivery') {
      if (!village.trim()) {
        setErrorMsg('कृपया गाँव व पोस्ट ऑफिस का नाम दर्ज करें');
        return;
      }
      if (!/^[1-9][0-9]{5}$/.test(pincode.trim())) {
        setErrorMsg('कृपया 6 अंकों का वैध भारतीय पिनकोड दर्ज करें (उदा: 247451)');
        return;
      }
    }

    setLoading(true);
    const idempotencyKey = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'idemp-' + Date.now();

    try {
      // Proactively sync farmer profile with checkout address
      if (farmerName.trim() || (fulfillmentType === 'delivery' && village.trim())) {
        await usersApi
          .updateProfile({
            name: farmerName.trim() || undefined,
            address: village.trim() || undefined,
            pincode: pincode.trim() || undefined,
            district: district.trim() || undefined,
          })
          .catch((err) => console.warn('Profile sync non-fatal error:', err));
      }

      const order = await ordersApi.createOrder(
        {
          items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
          fulfillmentType,
          deliveryAddress:
            fulfillmentType === 'delivery'
              ? {
                  village: village.trim(),
                  landmark: landmark.trim() || undefined,
                  pincode: pincode.trim(),
                  district: district.trim(),
                }
              : undefined,
          paymentMethod: 'cod',
        },
        idempotencyKey
      );

      isOrderPlaced.current = true;
      clearCart();
      router.push(`/orders/${order.id}`);
    } catch (err: any) {
      let friendlyMsg = err?.message || 'ऑर्डर दर्ज करने में असमर्थ। कृपया पुनः प्रयास करें।';
      if (typeof friendlyMsg === 'string') {
        if (friendlyMsg.includes('deliveryAddress') || friendlyMsg.includes('complete delivery address')) {
          friendlyMsg = 'कृपया गाँव/पता व 6 अंकों का पिनकोड सही दर्ज करें।';
        } else if (friendlyMsg.includes('idempotencyKey') || friendlyMsg.includes('idempotent')) {
          friendlyMsg = 'यह ऑर्डर पहले ही दर्ज किया जा चुका है। कृपया अपने ऑर्डर की जांच करें।';
        } else if (friendlyMsg.toLowerCase().includes('stock') || friendlyMsg.includes('Insufficient stock')) {
          friendlyMsg = 'क्षमा करें, चयनित उत्पाद का पर्याप्त स्टॉक उपलब्ध नहीं है।';
        } else if (friendlyMsg.includes('should not exist') || friendlyMsg.toLowerCase().includes('bad request')) {
          friendlyMsg = 'ऑर्डर विवरण में अमान्य जानकारी है। कृपया फ़ॉर्म दोबारा जांचें।';
        }
      }
      setErrorMsg(friendlyMsg);
    } finally {
      setLoading(false);
    }
  };

  const finalDeliveryFee = fulfillmentType === 'pickup' ? 0 : deliveryFee;
  const finalTotal = subtotal + finalDeliveryFee;

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-margin-desktop py-space-lg flex flex-col gap-space-lg mobile-nav-clearance">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-label-sm text-on-surface-variant">
          <Link href="/" className="hover:text-primary">होम</Link>
          <span>/</span>
          <Link href="/cart" className="hover:text-primary">शॉपिंग कार्ट</Link>
          <span>/</span>
          <span className="text-primary font-bold">चेकआउट व ऑर्डर पुष्टि</span>
        </div>

        <h1 className="font-headline-xl text-2xl md:text-3xl text-on-surface font-bold">
          सुरक्षित कृषि ऑर्डर चेकआउट
        </h1>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-error-container text-on-error-container font-label-md text-sm flex items-center gap-2">
            <span className="material-symbols-outlined text-[22px]">error</span>
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Fulfillment & Address */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Step 1: Delivery Mode Selection */}
            <section className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-sm flex flex-col gap-4">
              <div className="flex items-center gap-2 border-b border-surface-container pb-3">
                <span className="w-7 h-7 rounded-lg bg-primary text-on-primary flex items-center justify-center font-bold text-xs">
                  1
                </span>
                <h2 className="font-headline-md text-lg font-bold text-on-surface">
                  आपूर्ति का माध्यम चुनें (Fulfillment Method)
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Store Pickup Option */}
                <div
                  onClick={() => setFulfillmentType('pickup')}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex flex-col gap-2 ${
                    fulfillmentType === 'pickup'
                      ? 'border-primary bg-primary-fixed/20 shadow-sm'
                      : 'border-outline-variant/30 bg-surface-container-low hover:border-outline-variant'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 font-headline-md text-base font-bold text-on-surface">
                      <span className="material-symbols-outlined text-primary text-[22px]">store</span>
                      दुकान से उठाव (Dukaan Pickup)
                    </span>
                    <span className="font-code-md text-xs font-bold text-primary px-2 py-0.5 rounded bg-surface-container-lowest">
                      ₹0 शुल्क (Free)
                    </span>
                  </div>
                  <p className="font-body-sm text-xs text-on-surface-variant">
                    मुख्य मंडी डिपो काउंटर से स्वयं सामान प्राप्त करें। ऑर्डर पुष्टि के 1 घंटे में तैयार।
                  </p>
                </div>

                {/* Village Delivery Option */}
                <div
                  onClick={() => setFulfillmentType('delivery')}
                  className={`p-4 rounded-xl border-2 cursor-pointer transition-all flex flex-col gap-2 ${
                    fulfillmentType === 'delivery'
                      ? 'border-primary bg-primary-fixed/20 shadow-sm'
                      : 'border-outline-variant/30 bg-surface-container-low hover:border-outline-variant'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 font-headline-md text-base font-bold text-on-surface">
                      <span className="material-symbols-outlined text-primary text-[22px]">local_shipping</span>
                      गाँव / खेत पर डिलीवरी
                    </span>
                    <span className="font-code-md text-xs font-bold text-secondary px-2 py-0.5 rounded bg-surface-container-lowest">
                      {subtotal >= 1000 ? 'मुफ्त (FREE)' : '₹50'}
                    </span>
                  </div>
                  <p className="font-body-sm text-xs text-on-surface-variant">
                    माँ भगवती एक्सप्रेस गाड़ी द्वारा सीधे आपके गाँव के पते पर सुरक्षित पहुँचाया जाएगा।
                  </p>
                </div>
              </div>

              {/* Village Delivery Address Form */}
              {fulfillmentType === 'delivery' && (
                <div className="flex flex-col gap-4 pt-4 border-t border-surface-container">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="font-label-md text-xs text-on-surface font-bold">
                        किसान का पूरा नाम:
                      </label>
                      <input
                        type="text"
                        value={farmerName}
                        onChange={(e) => setFarmerName(e.target.value)}
                        placeholder="उदा: रामप्रसाद वर्मा"
                        className="h-11 px-3 bg-surface-container-low rounded-lg font-body-sm text-sm text-on-surface outline-none border border-outline-variant/30 focus:border-primary"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-label-md text-xs text-on-surface font-bold">
                        गाँव व पोस्ट ऑफिस (Village &amp; Post): *
                      </label>
                      <input
                        id="checkout-village-input"
                        type="text"
                        required
                        value={village}
                        onChange={(e) => setVillage(e.target.value)}
                        placeholder="उदा: ग्राम मिरजापुर अंबेहटा चाँद"
                        className="h-11 px-3 bg-surface-container-low rounded-lg font-body-sm text-sm text-on-surface outline-none border border-outline-variant/30 focus:border-primary"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="font-label-md text-xs text-on-surface font-bold">
                        जिला (District):
                      </label>
                      <input
                        type="text"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        placeholder="उदा: सहारनपुर"
                        className="h-11 px-3 bg-surface-container-low rounded-lg font-body-sm text-sm text-on-surface outline-none border border-outline-variant/30 focus:border-primary"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-label-md text-xs text-on-surface font-bold">
                        पिनकोड (6-Digit Pincode): *
                      </label>
                      <input
                        id="checkout-pincode-input"
                        type="text"
                        maxLength={6}
                        required
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                        placeholder="उदा: 247451"
                        className="h-11 px-3 bg-surface-container-low rounded-lg font-code-md text-sm text-on-surface outline-none border border-outline-variant/30 focus:border-primary"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="font-label-md text-xs text-on-surface font-bold">
                        निकटतम लैंडमार्क (Landmark):
                      </label>
                      <input
                        type="text"
                        value={landmark}
                        onChange={(e) => setLandmark(e.target.value)}
                        placeholder="उदा: प्राथमिक विद्यालय के पास"
                        className="h-11 px-3 bg-surface-container-low rounded-lg font-body-sm text-sm text-on-surface outline-none border border-outline-variant/30 focus:border-primary"
                      />
                    </div>
                  </div>
                </div>
              )}
            </section>

            {/* Step 2: Payment Policy (COD Guaranteed) */}
            <section className="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-sm flex flex-col gap-4">
              <div className="flex items-center gap-2 border-b border-surface-container pb-3">
                <span className="w-7 h-7 rounded-lg bg-primary text-on-primary flex items-center justify-center font-bold text-xs">
                  2
                </span>
                <h2 className="font-headline-md text-lg font-bold text-on-surface">
                  भुगतान का माध्यम (Payment Method)
                </h2>
              </div>

              <div className="p-4 rounded-xl bg-surface-container-low border border-primary/30 flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary text-on-primary flex items-center justify-center shrink-0 shadow">
                  <span className="material-symbols-outlined text-[28px]">payments</span>
                </div>
                <div className="flex-1 flex flex-col gap-1">
                  <div className="flex items-center justify-between flex-wrap gap-1">
                    <span className="font-headline-md text-base font-bold text-primary">
                      सामान मिलने पर नकद / UPI भुगतान (Cash on Delivery)
                    </span>
                    <span className="bg-primary-fixed text-on-primary-fixed font-code-md text-[11px] font-bold px-2 py-0.5 rounded">
                      100% सुरक्षित (0% Advance)
                    </span>
                  </div>
                  <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                    पहले आप अपने कीटनाशक व खाद की सील, बैच नंबर व सरकारी पक्का बिल अच्छी तरह जांच लें। सामान मिलने के बाद नकद अथवा UPI (PhonePe, GPay, Paytm) द्वारा भुगतान करें।
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* Right Column: Order Summary & Confirm Button */}
          <div className="lg:col-span-4 bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/30 shadow-sm flex flex-col gap-4 sticky top-24">
            <h2 className="font-headline-md text-lg font-bold text-on-surface pb-3 border-b border-surface-container">
              ऑर्डर विवरण ({items.length} उत्पाद)
            </h2>

            <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center justify-between text-xs py-1 border-b border-surface-container/50">
                  <div className="flex flex-col max-w-[180px]">
                    <span className="font-bold text-on-surface truncate">{product.name}</span>
                    <span className="text-on-surface-variant font-code-md">मात्रा: {quantity} नग</span>
                  </div>
                  <span className="font-bold text-on-surface font-price-hero">
                    ₹{product.price * quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-col gap-2 pt-2 border-t border-surface-container text-sm">
              <div className="flex items-center justify-between text-on-surface-variant text-xs">
                <span>सामान का कुल मूल्य (Subtotal):</span>
                <span className="font-bold text-on-surface">₹{subtotal}</span>
              </div>

              <div className="flex items-center justify-between text-on-surface-variant text-xs">
                <span>डिलीवरी शुल्क:</span>
                <span className={`font-bold ${finalDeliveryFee === 0 ? 'text-primary' : 'text-on-surface'}`}>
                  {finalDeliveryFee === 0 ? 'मुफ्त (FREE)' : `₹${finalDeliveryFee}`}
                </span>
              </div>

              <div className="pt-2 border-t border-surface-container flex items-baseline justify-between">
                <span className="font-headline-md text-base font-bold text-on-surface">कुल देय राशि:</span>
                <span className="font-price-hero text-2xl font-bold text-primary font-price-hero">
                  ₹{finalTotal}
                </span>
              </div>
            </div>

            <button
              id="place-order-submit-btn"
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-primary text-on-primary hover:bg-primary-container rounded-xl font-label-lg font-bold flex items-center justify-center gap-2 shadow transition-all active:scale-[0.98] disabled:opacity-50"
            >
              {loading ? (
                <>
                  <span className="material-symbols-outlined text-[20px] animate-spin">progress_activity</span>
                  <span>ऑर्डर दर्ज हो रहा है...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[20px]">check_circle</span>
                  <span>ऑर्डर पक्का करें (Confirm Order)</span>
                </>
              )}
            </button>

            <p className="text-[11px] text-center text-on-surface-variant">
              ऑर्डर पुष्टि के बाद आपको एसएमएस द्वारा रसीद व ट्रैकिंग नंबर भेजा जाएगा।
            </p>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}
