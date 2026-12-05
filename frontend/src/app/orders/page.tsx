'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ordersApi } from '@/lib/api/orders';
import { Order, OrderStatus } from '@/lib/api/types';
import { useAuth } from '@/context/AuthContext';

export default function OrderHistoryPage() {
  const { isAuthenticated, openLoginModal } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'active' | 'delivered' | 'cancelled'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      setError(null);
      const res = await ordersApi.getMyOrders({ limit: 50 });
      setOrders(res.items || []);
    } catch (err: unknown) {
      console.error('Failed to fetch orders:', err);
      const msg = err instanceof Error ? err.message : 'ऑर्डर सूची प्राप्त करने में त्रुटि';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchOrders();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const handleCancelOrder = async (orderId: string) => {
    if (!window.confirm('क्या आप वाकई इस ऑर्डर को रद्द करना चाहते हैं? (Are you sure you want to cancel this order?)')) {
      return;
    }
    setCancellingOrderId(orderId);
    try {
      await ordersApi.cancelOrder(orderId);
      // Refresh list
      await fetchOrders();
    } catch (err: unknown) {
      console.error('Failed to cancel order:', err);
      const msg = err instanceof Error ? err.message : 'ऑर्डर रद्द करने में असमर्थ';
      alert(`त्रुटि: ${msg}`);
    } finally {
      setCancellingOrderId(null);
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'placed':
        return {
          bg: 'bg-blue-100 text-blue-800',
          icon: 'hourglass_empty',
          labelHi: 'ऑर्डर प्राप्त (Placed)',
        };
      case 'confirmed':
        return {
          bg: 'bg-emerald-100 text-emerald-800',
          icon: 'verified',
          labelHi: 'स्वीकृत (Confirmed)',
        };
      case 'packed':
        return {
          bg: 'bg-amber-100 text-amber-800 animate-pulse',
          icon: 'inventory_2',
          labelHi: 'पैकिंग जारी (Packed)',
        };
      case 'ready_for_pickup':
        return {
          bg: 'bg-indigo-100 text-indigo-800',
          icon: 'storefront',
          labelHi: 'उठाव हेतु तैयार (Ready for Pickup)',
        };
      case 'out_for_delivery':
        return {
          bg: 'bg-purple-100 text-purple-800',
          icon: 'local_shipping',
          labelHi: 'गाँव रवाना (Out for Delivery)',
        };
      case 'delivered':
      case 'picked_up':
        return {
          bg: 'bg-emerald-100 text-emerald-800',
          icon: 'check_circle',
          labelHi: 'सफलतापूर्वक प्राप्त (Completed)',
        };
      case 'cancelled':
        return {
          bg: 'bg-red-100 text-red-800',
          icon: 'cancel',
          labelHi: 'निरस्त (Cancelled)',
        };
      default:
        return {
          bg: 'bg-stone-100 text-stone-800',
          icon: 'info',
          labelHi: status,
        };
    }
  };

  const isOrderActive = (status: OrderStatus) =>
    ['placed', 'confirmed', 'packed', 'ready_for_pickup', 'out_for_delivery'].includes(status);

  const isOrderDelivered = (status: OrderStatus) =>
    ['delivered', 'picked_up'].includes(status);

  const isOrderCancelled = (status: OrderStatus) => status === 'cancelled';

  // Filter & Search logic
  const filteredOrders = orders.filter((order) => {
    // Filter tab
    if (selectedFilter === 'active' && !isOrderActive(order.status)) return false;
    if (selectedFilter === 'delivered' && !isOrderDelivered(order.status)) return false;
    if (selectedFilter === 'cancelled' && !isOrderCancelled(order.status)) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchId = order.id.toLowerCase().includes(q);
      const matchItem = order.items?.some((i) =>
        (i.productName || i.product_name || '').toLowerCase().includes(q)
      );
      if (!matchId && !matchItem) return false;
    }
    return true;
  });

  const activeCount = orders.filter((o) => isOrderActive(o.status)).length;
  const deliveredCount = orders.filter((o) => isOrderDelivered(o.status)).length;
  const cancelledCount = orders.filter((o) => isOrderCancelled(o.status)).length;

  const totalSpent = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + (o.totalAmount ?? o.total_amount ?? 0), 0);

  if (!isAuthenticated) {
    return (
      <main className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="bg-white border border-stone-200 rounded-3xl p-8 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-primary flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-3xl">receipt_long</span>
          </div>
          <h1 className="text-2xl font-bold text-stone-900 mb-2">अपने ऑर्डर देखें (View Orders)</h1>
          <p className="text-sm text-stone-600 mb-6">
            अपने पूर्व ऑर्डर, पक्का बिल व रसीद देखने हेतु कृपया अपने मोबाइल नंबर से लॉगिन करें।
          </p>
          <button
            onClick={() => openLoginModal()}
            className="w-full bg-primary text-white font-bold py-3 px-6 rounded-xl hover:bg-primary-container transition-colors shadow-sm"
          >
            लॉगिन करें (Login via OTP)
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="w-full bg-surface pb-16 mobile-nav-clearance">
      {/* Top Banner */}
      <section className="bg-surface-container-low border-b border-stone-200 py-8 px-4 md:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-stone-500 mb-2">
              <Link href="/" className="hover:text-primary transition-colors">होम (Home)</Link>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
              <span className="text-primary font-bold">मेरे ऑर्डर व पक्का बिल</span>
            </div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl md:text-3xl font-extrabold text-stone-900 tracking-tight">
                किसान खरीद इतिहास (Order History)
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 bg-white border border-emerald-200 text-primary px-2.5 py-0.5 rounded-full text-xs font-bold font-mono">
                <span className="material-symbols-outlined text-[14px]">verified</span>
                GST Verified Ledger
              </span>
            </div>
            <p className="text-sm text-stone-600 mt-1 max-w-2xl">
              माँ भगवती किसान सेवा केंद्र से खरीदे गए सभी कीटनाशक, उर्वरक एवं बीजों का प्राधिकृत विवरण।
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3 bg-white p-3 rounded-2xl border border-stone-200 shadow-xs shrink-0">
            <div className="px-4 py-2 bg-stone-50 rounded-xl">
              <span className="text-[11px] font-semibold text-stone-500 block">कुल खरीदारी (Spent)</span>
              <span className="text-lg font-extrabold text-primary font-mono">
                ₹{totalSpent.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="px-4 py-2 bg-stone-50 rounded-xl">
              <span className="text-[11px] font-semibold text-stone-500 block">कुल ऑर्डर्स (Orders)</span>
              <span className="text-lg font-extrabold text-stone-900 font-mono">
                {orders.length}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace */}
      <section className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {/* Controls Bar: Filters & Search */}
        <div className="bg-white p-3 rounded-2xl border border-stone-200 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setSelectedFilter('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                selectedFilter === 'all'
                  ? 'bg-primary text-white shadow-xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <span>सभी (All)</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                selectedFilter === 'all' ? 'bg-white/20 text-white' : 'bg-stone-200 text-stone-700'
              }`}>
                {orders.length}
              </span>
            </button>
            <button
              onClick={() => setSelectedFilter('active')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                selectedFilter === 'active'
                  ? 'bg-secondary text-white shadow-xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <span>सक्रिय (Active)</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                selectedFilter === 'active' ? 'bg-white/20 text-white' : 'bg-stone-200 text-stone-700'
              }`}>
                {activeCount}
              </span>
            </button>
            <button
              onClick={() => setSelectedFilter('delivered')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                selectedFilter === 'delivered'
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              <span>पूर्ण (Delivered)</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                selectedFilter === 'delivered' ? 'bg-white/20 text-white' : 'bg-stone-200 text-stone-700'
              }`}>
                {deliveredCount}
              </span>
            </button>
            {cancelledCount > 0 && (
              <button
                onClick={() => setSelectedFilter('cancelled')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                  selectedFilter === 'cancelled'
                    ? 'bg-red-700 text-white shadow-xs'
                    : 'text-stone-600 hover:bg-stone-100'
                }`}
              >
                <span>रद्द (Cancelled)</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedFilter === 'cancelled' ? 'bg-white/20 text-white' : 'bg-stone-200 text-stone-700'
                }`}>
                  {cancelledCount}
                </span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-xl">
            <span className="material-symbols-outlined text-stone-400 text-lg">search</span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ऑर्डर क्रमांक या उत्पाद..."
              className="bg-transparent text-xs text-stone-800 placeholder:text-stone-400 outline-none w-full sm:w-56"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="text-stone-400 hover:text-stone-600">
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            )}
          </div>
        </div>

        {/* Content Stream */}
        {isLoading ? (
          <div className="flex flex-col gap-4 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs flex flex-col gap-4">
                <div className="flex justify-between items-center">
                  <div className="h-6 w-40 bg-stone-200 rounded" />
                  <div className="h-6 w-24 bg-stone-100 rounded-full" />
                </div>
                <div className="h-16 bg-stone-50 rounded-xl" />
                <div className="flex justify-between items-center pt-2 border-t border-stone-100">
                  <div className="h-6 w-28 bg-stone-200 rounded" />
                  <div className="h-8 w-32 bg-stone-100 rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 p-6 rounded-2xl text-center">
            <p className="text-sm text-red-700 font-semibold mb-3">{error}</p>
            <button
              onClick={fetchOrders}
              className="bg-red-600 text-white text-xs font-bold px-4 py-2 rounded-xl"
            >
              पुनः लोड करें (Retry)
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white border border-stone-200 rounded-3xl p-12 text-center max-w-lg mx-auto">
            <span className="material-symbols-outlined text-stone-300 text-6xl mb-3">inventory_2</span>
            <h3 className="text-lg font-bold text-stone-900 mb-1">कोई ऑर्डर नहीं मिला</h3>
            <p className="text-xs text-stone-500 mb-6">
              {searchQuery
                ? 'आपकी खोज से मेल खाता कोई आर्डर मौजूद नहीं है।'
                : 'आपने अभी तक कोई ऑर्डर दर्ज नहीं किया है।'}
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 bg-primary text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-primary-container transition-colors shadow-xs"
            >
              <span className="material-symbols-outlined text-[18px]">shopping_bag</span>
              उत्पाद कैटलॉग देखें (Browse Products)
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-5">
            {filteredOrders.map((order) => {
              const statusMeta = getStatusBadge(order.status);
              const totalAmount = order.totalAmount ?? order.total_amount ?? 0;
              const dateStr = order.createdAt || order.created_at
                ? new Date(order.createdAt || order.created_at!).toLocaleDateString('hi-IN', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })
                : 'हाल ही में';
              const canCancel = ['placed', 'confirmed'].includes(order.status);
              const fulfillmentType = order.fulfillmentType || order.fulfillment_type || 'pickup';

              return (
                <article
                  key={order.id}
                  className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden hover:shadow-md transition-shadow"
                >
                  {/* Order Card Header */}
                  <div className="bg-stone-50 px-6 py-4 flex flex-wrap items-center justify-between gap-4 border-b border-stone-100">
                    <div className="flex items-center gap-4 flex-wrap text-xs">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-stone-400 block tracking-wider">
                          ऑर्डर संदर्भ / Order ID
                        </span>
                        <span className="font-mono font-bold text-primary text-sm">
                          #{order.id.slice(0, 8).toUpperCase()}
                        </span>
                      </div>
                      <div className="w-px h-6 bg-stone-200 hidden sm:block" />
                      <div>
                        <span className="text-[10px] uppercase font-bold text-stone-400 block tracking-wider">
                          दिनांक / Date
                        </span>
                        <span className="font-semibold text-stone-800">{dateStr}</span>
                      </div>
                      <div className="w-px h-6 bg-stone-200 hidden sm:block" />
                      <div>
                        <span className="text-[10px] uppercase font-bold text-stone-400 block tracking-wider">
                          प्रकार / Type
                        </span>
                        <span className="font-semibold text-stone-800">
                          {fulfillmentType === 'pickup' ? 'दुकान पिकअप (Pickup)' : 'गाँव डिलीवरी (Delivery)'}
                        </span>
                      </div>
                    </div>

                    {/* Status Pill */}
                    <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${statusMeta.bg}`}>
                      <span className="material-symbols-outlined text-[16px]">{statusMeta.icon}</span>
                      <span>{statusMeta.labelHi}</span>
                    </div>
                  </div>

                  {/* Order Items List */}
                  <div className="p-6 flex flex-col gap-3">
                    <div className="divide-y divide-stone-100">
                      {order.items?.map((item) => {
                        const unitPrice = item.unitPrice ?? item.unit_price ?? 0;
                        const subtotal = item.subtotal ?? unitPrice * item.quantity;
                        const name = item.productName || item.product_name || `उत्पाद #${item.productId || item.product_id}`;

                        return (
                          <div key={item.id} className="py-2.5 flex items-center justify-between gap-4">
                            <div className="min-w-0 flex-1">
                              <h4 className="text-sm font-bold text-stone-900 truncate">{name}</h4>
                              <span className="text-xs text-stone-500">
                                मात्रा: {item.quantity} • ₹{unitPrice.toLocaleString('en-IN')} प्रति इकाई
                              </span>
                            </div>
                            <span className="font-mono font-bold text-sm text-stone-900 shrink-0">
                              ₹{subtotal.toLocaleString('en-IN')}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Card Footer Bar */}
                    <div className="pt-4 border-t border-stone-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                      <div>
                        <span className="text-xs text-stone-500 block">कुल देय राशि (Total Amount)</span>
                        <span className="text-xl font-extrabold text-primary font-mono">
                          ₹{totalAmount.toLocaleString('en-IN')}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {canCancel && (
                          <button
                            onClick={() => handleCancelOrder(order.id)}
                            disabled={cancellingOrderId === order.id}
                            className="px-3.5 py-2 rounded-xl text-xs font-bold text-red-700 border border-red-200 hover:bg-red-50 transition-colors disabled:opacity-50"
                          >
                            {cancellingOrderId === order.id ? 'रद्द हो रहा है...' : 'ऑर्डर रद्द करें (Cancel)'}
                          </button>
                        )}
                        <Link
                          href={`/orders/${order.id}`}
                          className="flex items-center justify-center gap-1.5 bg-primary text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-primary-container transition-colors shadow-xs"
                        >
                          <span className="material-symbols-outlined text-[16px]">location_searching</span>
                          ट्रैक व रसीद (Track / Invoice)
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
