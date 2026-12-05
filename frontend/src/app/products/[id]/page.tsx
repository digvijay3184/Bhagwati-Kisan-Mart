'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Header } from '../../../components/Header';
import { Footer } from '../../../components/Footer';
import { productsApi } from '../../../lib/api/products';
import { Product } from '../../../lib/api/types';
import { useCart } from '../../../context/CartContext';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params?.id as string;

  const { addToCart, items } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!productId) return;
    setLoading(true);
    productsApi
      .getProductById(productId)
      .then((res) => {
        setProduct(res);
      })
      .catch((err) => setError(err.message || 'उत्पाद प्राप्त करने में त्रुटि हुई।'))
      .finally(() => setLoading(false));
  }, [productId]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-surface">
        <Header />
        <main className="flex-1 max-w-7xl mx-auto w-full p-8 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-4xl text-primary animate-spin">progress_activity</span>
            <p className="font-label-md text-on-surface-variant">उत्पाद विवरण लोड हो रहा है...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex flex-col bg-surface">
        <Header />
        <main className="flex-1 max-w-7xl mx-auto w-full p-8 text-center flex flex-col items-center justify-center">
          <span className="material-symbols-outlined text-5xl text-error mb-2">error</span>
          <h2 className="font-headline-md font-bold text-on-surface">{error || 'उत्पाद नहीं मिला'}</h2>
          <Link href="/products" className="mt-4 px-4 py-2 bg-primary text-on-primary rounded-lg font-label-md">
            कैटलॉग पर वापस जाएं
          </Link>
        </main>
        <Footer />
      </div>
    );
  }

  const savings = Math.max(0, product.mrp - product.price);
  const cartItem = items.find((i) => i.product.id === product.id);
  const inCartQty = cartItem ? cartItem.quantity : 0;
  const maxAvailable = product.stockQty;

  const handleAddToCart = () => {
    if (quantity <= 0 || product.stockQty <= 0) return;
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const handleBuyNow = () => {
    if (quantity <= 0 || product.stockQty <= 0) return;
    addToCart(product, quantity);
    router.push('/checkout');
  };

  const imageSrc =
    product.imageUrls && product.imageUrls.length > 0
      ? product.imageUrls[0]
      : 'https://placehold.co/500x500/png?text=' + encodeURIComponent(product.name);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-margin-desktop py-space-lg flex flex-col gap-space-lg pb-28 md:pb-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-label-sm text-on-surface-variant">
          <Link href="/" className="hover:text-primary">होम</Link>
          <span>/</span>
          <Link href={`/products?category=${product.category}`} className="hover:text-primary capitalize">
            {product.category}
          </Link>
          <span>/</span>
          <span className="text-primary font-bold truncate max-w-xs">{product.name}</span>
        </div>

        {/* Product Hero Grid (Left Photo, Right Purchasing Info) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-surface-container-lowest p-6 md:p-space-lg rounded-2xl border border-outline-variant/30 shadow-sm">
          {/* Left Column: Visual Showcase */}
          <div className="lg:col-span-5 flex flex-col gap-space-md">
            <div className="relative w-full h-80 sm:h-96 bg-surface-container-low/40 rounded-xl p-6 flex items-center justify-center border border-outline-variant/20">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageSrc}
                alt={product.name}
                className="max-h-full max-w-full object-contain mix-blend-multiply"
              />
            </div>

            {/* Trust Seals Bar */}
            <div className="bg-surface-container-low rounded-xl p-space-sm flex items-center justify-around text-center text-xs">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[20px]">science</span>
                <div className="text-left">
                  <p className="font-bold text-on-surface">प्रयोगशाला परीक्षित</p>
                  <p className="text-on-surface-variant font-code-md text-[10px]">Lab Tested</p>
                </div>
              </div>
              <div className="h-6 w-px bg-outline-variant/40"></div>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[20px]">lock</span>
                <div className="text-left">
                  <p className="font-bold text-on-surface">होलोग्राम सील पैक</p>
                  <p className="text-on-surface-variant font-code-md text-[10px]">Tamper Proof</p>
                </div>
              </div>
              <div className="h-6 w-px bg-outline-variant/40"></div>
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-primary text-[20px]">shield</span>
                <div className="text-left">
                  <p className="font-bold text-on-surface">प्राधिकृत डीपो</p>
                  <p className="text-on-surface-variant font-code-md text-[10px]">Govt. Licensed</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Purchasing & Technical Overview */}
          <div className="lg:col-span-7 flex flex-col gap-space-md">
            {/* Category Pill & Brand */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="px-3 py-1 bg-secondary-fixed text-on-secondary-fixed-variant rounded-full font-label-md text-xs font-bold inline-flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">verified</span>
                {product.brand} • {product.category.toUpperCase()}
              </span>
              <span className="font-code-md text-xs text-on-surface-variant bg-surface-container-low px-2 py-1 rounded">
                HSN: {product.hsnCode || '380893'} • GST {product.gstRate}%
              </span>
            </div>

            {/* Product Title */}
            <div>
              <h1 className="font-headline-xl text-2xl md:text-3xl text-on-surface font-bold">
                {product.name}
              </h1>
              {product.description && (
                <p className="font-body-md text-on-surface-variant mt-2 leading-relaxed">
                  {product.description}
                </p>
              )}
            </div>

            {/* Pricing Card */}
            <div className="bg-surface-container-low p-space-md rounded-xl flex flex-col gap-1 border border-outline-variant/20">
              <div className="flex items-baseline gap-space-md flex-wrap">
                <span className="font-price-hero text-3xl md:text-4xl text-primary font-bold">
                  ₹{product.price}
                </span>
                {product.mrp > product.price && (
                  <span className="font-body-lg text-lg text-outline line-through">₹{product.mrp}</span>
                )}
                {savings > 0 && (
                  <span className="px-space-sm py-1 bg-secondary-fixed text-on-secondary-fixed-variant font-label-md text-xs rounded-lg font-bold">
                    बचत ₹{savings} (छूट दर)
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1 text-on-surface-variant text-xs mt-1">
                <span className="material-symbols-outlined text-[16px] text-primary">check_circle</span>
                <span>सभी कर व {product.gstRate}% जीएसटी सहित (Inclusive of all Taxes)</span>
              </div>
            </div>

            {/* Stock Availability Indicator */}
            <div className="flex items-center gap-2">
              {product.inStock && product.stockQty > 0 ? (
                <span className="inline-flex items-center gap-1 text-primary font-bold font-label-md text-sm bg-primary-fixed/30 px-3 py-1 rounded-full">
                  <span className="material-symbols-outlined text-[18px]">inventory</span>
                  मंडी डिपो में उपलब्ध ({product.stockQty} नग शेष)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-error font-bold font-label-md text-sm bg-error-container/40 px-3 py-1 rounded-full">
                  <span className="material-symbols-outlined text-[18px]">cancel</span>
                  स्टॉक समाप्त (Out of Stock)
                </span>
              )}
            </div>

            {/* Quantity Selector & Action Buttons */}
            {product.inStock && product.stockQty > 0 ? (
              <div className="flex flex-col gap-4 pt-2">
                <div className="flex items-center gap-4">
                  <span className="font-label-md text-sm text-on-surface font-bold">मात्रा (Quantity):</span>
                  <div className="flex items-center bg-surface-container-low rounded-xl border border-outline-variant/40 p-1">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="w-10 h-10 rounded-lg bg-surface-container-lowest text-on-surface flex items-center justify-center font-bold disabled:opacity-30 hover:bg-surface-container-high transition-colors"
                    >
                      -
                    </button>
                    <span className="w-12 text-center font-headline-md text-lg font-bold text-on-surface">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => Math.min(product.stockQty, q + 1))}
                      disabled={quantity >= product.stockQty}
                      className="w-10 h-10 rounded-lg bg-surface-container-lowest text-on-surface flex items-center justify-center font-bold disabled:opacity-30 hover:bg-surface-container-high transition-colors"
                    >
                      +
                    </button>
                  </div>
                  {inCartQty > 0 && (
                    <span className="text-xs text-on-surface-variant font-code-md">
                      (कार्ट में {inCartQty} पहले से है)
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <button
                    id="add-to-cart-btn"
                    onClick={handleAddToCart}
                    className={`h-12 rounded-xl font-label-lg font-bold flex items-center justify-center gap-2 border transition-all ${
                      added
                        ? 'bg-secondary text-on-secondary border-secondary'
                        : 'bg-surface-container-lowest text-primary border-primary hover:bg-primary-fixed/20'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">
                      {added ? 'check' : 'add_shopping_cart'}
                    </span>
                    <span>{added ? 'कार्ट में जोड़ा गया!' : 'कार्ट में जोड़ें (Add to Cart)'}</span>
                  </button>

                  <button
                    id="buy-now-btn"
                    onClick={handleBuyNow}
                    className="h-12 rounded-xl font-label-lg font-bold flex items-center justify-center gap-2 bg-primary text-on-primary hover:bg-primary-container shadow transition-all active:scale-[0.98]"
                  >
                    <span className="material-symbols-outlined text-[20px]">store</span>
                    <span>अभी खरीदें (Buy Now)</span>
                  </button>
                </div>
              </div>
            ) : null}

            {/* Dosage Information Card */}
            {product.dosageInfo && (
              <div className="mt-2 p-4 rounded-xl bg-surface-container-low/70 border border-outline-variant/30 flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 text-primary font-bold font-label-md text-sm">
                  <span className="material-symbols-outlined text-[20px]">biotech</span>
                  <span>अनुशंसित छिड़काव मात्रा (Dosage Guide):</span>
                </div>
                <p className="font-body-md text-sm text-on-surface">
                  {product.dosageInfo}
                </p>
                <span className="text-[11px] text-on-surface-variant mt-0.5">
                  छिड़काव हमेशा शांत मौसम में व सुरक्षा दस्ताने पहनकर करें।
                </span>
              </div>
            )}

            {/* Mobile Advisory Call Strip */}
            <div className="md:hidden mt-2 p-3 rounded-xl bg-primary text-on-primary flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px]">support_agent</span>
                <span className="font-label-md text-xs font-bold">कृषि वैज्ञानिक सहायता</span>
              </div>
              <a
                href="tel:18008905421"
                className="px-2.5 py-1 rounded bg-white text-primary font-label-sm text-xs font-bold active:scale-95"
              >
                1800-890-5421
              </a>
            </div>
          </div>
        </div>

        {/* Persistent Sticky Bottom Action Bar on Mobile */}
        {product.inStock && product.stockQty > 0 ? (
          <div
            id="mobile-sticky-action-bar"
            className="fixed bottom-16 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] border-t border-outline-variant/30 flex items-center justify-between gap-3 pb-safe md:hidden"
          >
            <div className="flex flex-col min-w-0 pr-1">
              <div className="flex items-center gap-1.5">
                <span className="font-label-sm text-[10px] text-on-surface-variant">कुल मूल्य:</span>
                <span className="px-1 py-0.2 rounded bg-emerald-100 text-emerald-800 font-label-sm text-[9px] font-bold">
                  GST {product.gstRate}% सहित
                </span>
              </div>
              <span className="font-price-hero text-xl font-extrabold text-primary leading-tight truncate">
                ₹{product.price * quantity}
              </span>
              <span className="font-label-sm text-[10px] text-secondary font-semibold truncate">
                {quantity} नग चयनित
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                id="add-to-cart-btn"
                onClick={handleAddToCart}
                className={`min-h-[44px] px-3.5 rounded-xl font-label-md font-bold flex items-center justify-center gap-1 border transition-all ${
                  added
                    ? 'bg-secondary text-on-secondary border-secondary'
                    : 'bg-surface-container-high text-primary border-primary/30 active:bg-surface-container-highest'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {added ? 'check' : 'add_shopping_cart'}
                </span>
                <span className="text-xs">{added ? 'जोड़ा गया' : 'कार्ट'}</span>
              </button>

              <button
                onClick={handleBuyNow}
                className="min-h-[44px] px-4 rounded-xl bg-primary text-on-primary font-headline-md text-xs font-bold flex items-center gap-1 active:scale-[0.98] transition-transform shadow"
              >
                <span className="material-symbols-outlined text-[18px]">store</span>
                <span>अभी खरीदें</span>
              </button>
            </div>
          </div>
        ) : null}
      </main>

      <Footer />
    </div>
  );
}
