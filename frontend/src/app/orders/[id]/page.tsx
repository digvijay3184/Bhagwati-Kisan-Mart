'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { ordersApi } from '@/lib/api/orders';
import { Order, OrderStatus } from '@/lib/api/types';
import { useAuth } from '@/context/AuthContext';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function OrderTrackingPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const orderId = resolvedParams.id;

  const { isAuthenticated, openLoginModal } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchOrder = async (isManual = false) => {
    if (isManual) setIsRefreshing(true);
    try {
      setError(null);
      const data = await ordersApi.getOrderById(orderId);
      setOrder(data);
    } catch (err: unknown) {
      console.error('Failed to fetch order:', err);
      const msg = err instanceof Error ? err.message : 'ऑर्डर लोड करने में असमर्थ (Unable to load order)';
      setError(msg);
    } finally {
      setIsLoading(false);
      if (isManual) setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (orderId) {
      fetchOrder();
    }
  }, [orderId, isAuthenticated]);

  if (isLoading) {
    return (
      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8 animate-pulse">
        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs mb-8">
          <div className="h-8 w-64 bg-stone-200 rounded mb-3" />
          <div className="h-4 w-96 bg-stone-100 rounded" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="h-64 bg-white rounded-2xl border border-stone-200 shadow-xs p-6" />
            <div className="h-48 bg-white rounded-2xl border border-stone-200 shadow-xs p-6" />
          </div>
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="h-80 bg-white rounded-2xl border border-stone-200 shadow-xs p-6" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8 shadow-sm">
          <span className="material-symbols-outlined text-red-600 text-5xl mb-2">error</span>
          <h2 className="text-xl font-bold text-stone-900 mb-2">ऑर्डर विवरण प्राप्त नहीं हुआ</h2>
          <p className="text-sm text-stone-600 mb-6">{error || 'Order not found or access denied.'}</p>
          {!isAuthenticated ? (
            <button
              onClick={() => openLoginModal()}
              className="bg-primary text-white font-bold px-6 py-2.5 rounded-xl hover:bg-primary-container transition-colors"
            >
              लॉगिन करें (Login to View)
            </button>
          ) : (
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => fetchOrder(true)}
                className="bg-primary text-white font-bold px-5 py-2 rounded-xl hover:bg-primary-container transition-colors"
              >
                पुनः प्रयास करें (Retry)
              </button>
              <Link
                href="/orders"
                className="bg-stone-100 text-stone-700 font-bold px-5 py-2 rounded-xl hover:bg-stone-200 transition-colors"
              >
                सभी ऑर्डर (My Orders)
              </Link>
            </div>
          )}
        </div>
      </main>
    );
  }

  const fulfillmentType = order.fulfillmentType || order.fulfillment_type || 'pickup';
  const status = order.status;
  const isCancelled = status === 'cancelled';
  const totalAmount = order.totalAmount ?? order.total_amount ?? 0;
  const gstInvoiceNo = order.gstInvoiceNo || order.gst_invoice_no || `GST-UP-24-${order.id.slice(0, 6).toUpperCase()}`;

  // Steps definition based on fulfillment type
  const steps = fulfillmentType === 'pickup'
    ? [
        { key: 'placed', labelHi: 'ऑर्डर प्राप्त', labelEn: 'Placed', icon: 'check' },
        { key: 'confirmed', labelHi: 'दुकान स्वीकृत', labelEn: 'Confirmed', icon: 'verified' },
        { key: 'packed', labelHi: 'सीलबंद पैकिंग', labelEn: 'Packed', icon: 'inventory_2' },
        { key: 'ready_for_pickup', labelHi: 'उठाव हेतु तैयार', labelEn: 'Ready Pickup', icon: 'storefront' },
        { key: 'picked_up', labelHi: 'सुपुर्द', labelEn: 'Picked Up', icon: 'task_alt' },
      ]
    : [
        { key: 'placed', labelHi: 'ऑर्डर प्राप्त', labelEn: 'Placed', icon: 'check' },
        { key: 'confirmed', labelHi: 'स्वीकृत', labelEn: 'Confirmed', icon: 'verified' },
        { key: 'packed', labelHi: 'सीलबंद पैकिंग', labelEn: 'Packed', icon: 'inventory_2' },
        { key: 'out_for_delivery', labelHi: 'गाँव रवाना', labelEn: 'Out for Delivery', icon: 'local_shipping' },
        { key: 'delivered', labelHi: 'डिलीवर हुआ', labelEn: 'Delivered', icon: 'task_alt' },
      ];

  const statusOrderIndex: Record<string, number> = {
    placed: 0,
    confirmed: 1,
    packed: 2,
    ready_for_pickup: 3,
    out_for_delivery: 3,
    picked_up: 4,
    delivered: 4,
  };

  const currentStepIndex = isCancelled ? -1 : (statusOrderIndex[status] ?? 0);
  const progressPercent = isCancelled ? 0 : Math.min(100, Math.max(10, (currentStepIndex / 4) * 100));

  const handlePrint = () => {
    window.print();
  };

  const handleShareWhatsApp = () => {
    const text = encodeURIComponent(
      `नमस्ते! भगवती किसान मार्ट से मेरा ऑर्डर #${order.id.slice(0, 8)} दर्ज हो चुका है। कुल राशि: ₹${totalAmount.toLocaleString('en-IN')}। स्थिति: ${order.status}`
    );
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <main className="w-full bg-surface pb-16 mobile-nav-clearance">
      {/* Status Banner */}
      <section className="w-full bg-surface-container-low py-8 px-4 md:px-8 border-b border-stone-200">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className={`w-14 h-14 rounded-full flex items-center justify-center shrink-0 shadow-md ${
              isCancelled ? 'bg-red-600 text-white' : 'bg-primary text-white'
            }`}>
              <span className="material-symbols-outlined text-3xl">
                {isCancelled ? 'cancel' : 'check_circle'}
              </span>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider ${
                  isCancelled
                    ? 'bg-red-100 text-red-800'
                    : 'bg-primary-container text-white'
                }`}>
                  {isCancelled ? 'रद्द • Cancelled' : 'सफल ऑर्डर • Order Placed'}
                </span>
                <span className="bg-amber-100 text-amber-900 text-xs font-semibold px-2.5 py-0.5 rounded-full">
                  पक्का बिल तैयार • {gstInvoiceNo}
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-stone-900 tracking-tight">
                {isCancelled ? 'ऑर्डर रद्द कर दिया गया है' : 'ऑर्डर सफलतापूर्वक दर्ज हुआ!'}
                <span className="text-lg md:text-xl font-normal text-stone-600 ml-2">
                  ({isCancelled ? 'Order Cancelled' : 'Order Placed Successfully'})
                </span>
              </h1>
              <p className="text-sm text-stone-600 mt-1">
                {isCancelled
                  ? 'यह आर्डर रद्द हो चुका है एवं आरक्षित स्टॉक वापस गोदाम में जोड़ दिया गया है।'
                  : 'माँ भगवती किसान सेवा केंद्र द्वारा आपका ऑर्डर सुरक्षित स्वीकार कर लिया गया है।'}
              </p>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-stone-200 shadow-xs flex flex-col sm:flex-row gap-4 md:gap-8 shrink-0">
            <div>
              <span className="text-xs uppercase tracking-wider text-stone-500 font-semibold block">
                ऑर्डर क्रमांक / Order ID
              </span>
              <span className="font-mono text-lg font-bold text-primary">
                #{order.id.slice(0, 8).toUpperCase()}
              </span>
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider text-stone-500 font-semibold block">
                {fulfillmentType === 'pickup' ? 'उठाव खिड़की / Pickup Window' : 'डिलीवरी अनुमान / Delivery Window'}
              </span>
              <span className="text-sm font-bold text-secondary flex items-center gap-1 mt-0.5">
                <span className="material-symbols-outlined text-[16px]">schedule</span>
                {fulfillmentType === 'pickup' ? 'आज दोपहर 12:30 PM तक' : '24 घंटे के भीतर गाँव डिलीवरी'}
              </span>
            </div>
            <div className="flex items-center">
              <button
                onClick={() => fetchOrder(true)}
                disabled={isRefreshing}
                className="flex items-center gap-1.5 text-xs font-bold text-primary bg-primary/10 hover:bg-primary/20 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                title="Refresh order status"
              >
                <span className={`material-symbols-outlined text-[16px] ${isRefreshing ? 'animate-spin' : ''}`}>
                  sync
                </span>
                {isRefreshing ? 'जाँच जारी...' : 'रिफ्रेश स्थिति'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Tracking Workspace */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: 5-Step Tracker & Depot Details */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* 5-Step Tracker Card */}
            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs">
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-2xl">route</span>
                  <h2 className="text-lg font-bold text-stone-900">आपूर्ति स्थिति / Order Lifecycle</h2>
                </div>
                <span className="text-xs font-mono px-2.5 py-1 rounded bg-stone-100 font-bold text-stone-700">
                  Status: <span className="text-primary uppercase">{order.status}</span>
                </span>
              </div>

              {isCancelled ? (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-3">
                  <span className="material-symbols-outlined text-red-600 text-3xl shrink-0">cancel</span>
                  <div>
                    <h3 className="text-sm font-bold text-red-900">ऑर्डर निरस्त (Order Cancelled)</h3>
                    <p className="text-xs text-red-700 mt-0.5">
                      यह आर्डर रद्द कर दिया गया है। यदि कोई राशि काटी गई थी तो वह काउंटर पर वापस कर दी जाएगी।
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  {/* Desktop Linear Stepper */}
                  <div className="relative py-6 hidden sm:block">
                    <div className="absolute top-1/2 left-6 right-6 -translate-y-1/2 h-1.5 bg-stone-200 rounded-full" />
                    <div
                      className="absolute top-1/2 left-6 -translate-y-1/2 h-1.5 bg-primary rounded-full transition-all duration-500"
                      style={{ width: `${progressPercent}%` }}
                    />
                    <div className="relative z-10 flex justify-between">
                      {steps.map((step, idx) => {
                        const isDone = idx < currentStepIndex;
                        const isCurrent = idx === currentStepIndex;
                        return (
                          <div key={step.key} className="flex flex-col items-center text-center max-w-[90px]">
                            <div
                              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-xs transition-colors ${
                                isDone
                                  ? 'bg-primary text-white'
                                  : isCurrent
                                  ? 'bg-secondary text-white ring-4 ring-secondary/20 animate-pulse'
                                  : 'bg-stone-200 text-stone-500'
                              }`}
                            >
                              <span className="material-symbols-outlined text-[18px]">
                                {isDone ? 'check' : step.icon}
                              </span>
                            </div>
                            <span className={`text-xs font-bold mt-2 leading-tight ${isCurrent ? 'text-secondary' : 'text-stone-900'}`}>
                              {step.labelHi}
                            </span>
                            <span className="text-[10px] text-stone-500">{step.labelEn}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Mobile Stepper */}
                  <div className="flex flex-col gap-3 sm:hidden">
                    {steps.map((step, idx) => {
                      const isDone = idx < currentStepIndex;
                      const isCurrent = idx === currentStepIndex;
                      return (
                        <div
                          key={step.key}
                          className={`flex items-center gap-3 p-2.5 rounded-xl border ${
                            isCurrent
                              ? 'bg-amber-50/60 border-amber-200'
                              : isDone
                              ? 'bg-emerald-50/50 border-emerald-100'
                              : 'bg-white border-stone-100 opacity-60'
                          }`}
                        >
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                              isDone
                                ? 'bg-primary text-white'
                                : isCurrent
                                ? 'bg-secondary text-white'
                                : 'bg-stone-200 text-stone-500'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              {isDone ? 'check' : step.icon}
                            </span>
                          </div>
                          <div className="flex-1">
                            <span className={`text-xs font-bold block ${isCurrent ? 'text-secondary' : 'text-stone-900'}`}>
                              {idx + 1}. {step.labelHi} ({step.labelEn})
                            </span>
                          </div>
                          {isCurrent && (
                            <span className="text-[10px] uppercase font-bold text-secondary bg-secondary/10 px-2 py-0.5 rounded">
                              सक्रिय (Active)
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Mandi Depot Pickup Counter / Delivery Station */}
            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs flex flex-col gap-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="bg-amber-100 text-amber-900 text-xs font-bold px-2.5 py-0.5 rounded uppercase">
                    {fulfillmentType === 'pickup' ? 'उठाव केंद्र • Pickup Station' : 'डिलीवरी पता • Delivery Address'}
                  </span>
                  <h3 className="text-lg font-bold text-stone-900 mt-1">
                    {fulfillmentType === 'pickup' ? 'मुख्य बाज़ार डिपो काउंटर' : 'गाँव वितरण पता'}
                  </h3>
                </div>
                <div className="bg-primary text-white px-4 py-2.5 rounded-xl flex items-center gap-3 self-start sm:self-center shadow-xs">
                  <span className="material-symbols-outlined text-2xl">pin</span>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase tracking-wider opacity-80">काउंटर टोकन</span>
                    <span className="font-mono text-lg font-extrabold tracking-wider leading-none">
                      {order.id.slice(0, 4).toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-stone-50 p-4 rounded-xl border border-stone-100">
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-stone-500 font-semibold">
                    {fulfillmentType === 'pickup' ? 'डिपो का पता / Store Location' : 'किसान का पता / Farmer Details'}
                  </span>
                  <span className="text-sm font-bold text-stone-900">माँ भगवती किसान सेवा केंद्र</span>
                  <span className="text-xs text-stone-600 leading-relaxed">
                    दुकान नं. 14-16, कृषि उपज मंडी समिति गेट के सामने, मंडी रोड, उत्तर प्रदेश
                  </span>
                  <span className="font-mono text-xs text-stone-600 mt-1">पिन: 202001 • फोन: +91 94520 11223</span>
                </div>
                <div className="flex flex-col justify-between gap-3">
                  <div className="flex items-center gap-1.5 text-primary text-xs font-semibold">
                    <span className="material-symbols-outlined text-[18px]">alarm_on</span>
                    <span>काउंटर समय: प्रातः 8:30 AM से सायं 7:00 PM</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <a
                      href="https://maps.google.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px] text-primary">near_me</span>
                      दिशा-निर्देश (Map)
                    </a>
                    <a
                      href="tel:9452011223"
                      className="flex-1 bg-white hover:bg-stone-100 text-stone-700 border border-stone-200 px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-colors"
                    >
                      <span className="material-symbols-outlined text-[16px] text-primary">call</span>
                      डिपो कॉल करें
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={handleShareWhatsApp}
                className="bg-white hover:bg-stone-50 border border-stone-200 p-3.5 rounded-xl shadow-xs flex items-center gap-3 text-left transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-xl">chat</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-stone-900 block">व्हाट्सएप रसीद</span>
                  <span className="text-[10px] text-stone-500">Send WhatsApp</span>
                </div>
              </button>
              <button
                onClick={handlePrint}
                className="bg-white hover:bg-stone-50 border border-stone-200 p-3.5 rounded-xl shadow-xs flex items-center gap-3 text-left transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-xl">receipt_long</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-stone-900 block">पक्का बिल प्रिंट</span>
                  <span className="text-[10px] text-stone-500">Print Tax Bill</span>
                </div>
              </button>
              <a
                href="tel:18008905421"
                className="bg-white hover:bg-stone-50 border border-stone-200 p-3.5 rounded-xl shadow-xs flex items-center gap-3 text-left transition-colors"
              >
                <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-xl">support_agent</span>
                </div>
                <div>
                  <span className="text-xs font-bold text-stone-900 block">किसान हेल्पलाइन</span>
                  <span className="text-[10px] text-stone-500">1800-890-5421</span>
                </div>
              </a>
            </div>
          </div>

          {/* Right Column: Itemized Order Summary */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-xl">shopping_bag</span>
                  <h3 className="text-lg font-bold text-stone-900">ऑर्डर सारांश (Summary)</h3>
                </div>
                <span className="text-xs bg-stone-100 text-stone-700 font-semibold px-2.5 py-0.5 rounded-full">
                  {order.items?.length || 0} उत्पाद
                </span>
              </div>

              {/* Items List */}
              <div className="flex flex-col divide-y divide-stone-100 py-3">
                {order.items?.map((item) => {
                  const unitPrice = item.unitPrice ?? item.unit_price ?? 0;
                  const itemSubtotal = item.subtotal ?? unitPrice * item.quantity;
                  const name = item.productName || item.product_name || `Product #${item.productId || item.product_id}`;

                  return (
                    <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-bold text-stone-900 truncate">{name}</h4>
                        <div className="flex items-center gap-2 mt-0.5 text-xs text-stone-500">
                          <span>मात्रा: {item.quantity}</span>
                          <span>•</span>
                          <span>₹{unitPrice.toLocaleString('en-IN')} प्रत्येक</span>
                        </div>
                      </div>
                      <span className="text-sm font-bold text-primary font-mono shrink-0">
                        ₹{itemSubtotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Ledger */}
              <div className="bg-stone-50 p-4 rounded-xl border border-stone-100 flex flex-col gap-2 mt-2">
                <div className="flex justify-between text-xs text-stone-600">
                  <span>सामान का कुल मूल्य (Subtotal)</span>
                  <span className="font-mono">₹{totalAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-xs text-stone-600">
                  <span>डिलीवरी / पिकअप शुल्क</span>
                  <span className="font-bold text-primary">निःशुल्क (FREE)</span>
                </div>
                <div className="flex justify-between text-xs text-stone-500">
                  <span>जीएसटी (GST Included in Bill)</span>
                  <span className="font-mono">शामिल</span>
                </div>
                <div className="h-px bg-stone-200 my-1" />
                <div className="flex items-baseline justify-between pt-1">
                  <div>
                    <span className="text-sm font-bold text-stone-900 block">कुल देय राशि (Total)</span>
                    <span className="text-[11px] text-stone-500">
                      {order.paymentMethod === 'cod' ? 'सामान मिलने पर नकद / UPI' : 'भुगतान पूर्ण'}
                    </span>
                  </div>
                  <span className="text-2xl font-extrabold text-primary font-mono">
                    ₹{totalAmount.toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              {/* Trust Badge */}
              <div className="mt-4 bg-emerald-50 border border-emerald-200 p-3 rounded-xl flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-2xl shrink-0">verified</span>
                <div>
                  <span className="text-xs font-bold text-emerald-950 block">100% पक्का सरकारी बिल</span>
                  <span className="text-[11px] text-emerald-800">CIB&RC अधिकृत कृषि रक्षा केंद्र द्वारा जारी</span>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-stone-50 p-5 rounded-2xl border border-stone-200 text-xs text-stone-700 flex flex-col gap-2">
              <span className="font-bold text-stone-900 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-secondary text-base">info</span>
                उठाव / प्राप्ति निर्देश (Important Instructions):
              </span>
              <ul className="list-disc pl-5 space-y-1 text-stone-600">
                <li>काउंटर पर अपना रजिस्टर्ड फोन नंबर अथवा आर्डर क्रमांक बताएं।</li>
                <li>दवा लेते समय ढक्कन की सील व होलोग्राम अवश्य जांच लें।</li>
                <li>पक्का बिल सुरक्षित रखें, यह सरकारी क्लेम व सब्सिडी हेतु मान्य है।</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
