'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Product } from '../lib/api/types';
import { useCart } from '../context/CartContext';

export const ProductCard: React.FC<{ product: Product }> = ({ product }) => {
  const { addToCart, items } = useCart();
  const [added, setAdded] = useState(false);

  const cartItem = items.find((i) => i.product.id === product.id);
  const currentQuantityInCart = cartItem ? cartItem.quantity : 0;
  const savings = Math.max(0, product.mrp - product.price);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!product.inStock || product.stockQty <= 0) return;

    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const categoryLabelMap: Record<string, { hi: string; en: string; bg: string; text: string }> = {
    insecticide: { hi: 'कीटनाशक', en: 'Insecticide', bg: 'bg-amber-100', text: 'text-amber-900' },
    fungicide: { hi: 'फफूंदनाशक', en: 'Fungicide', bg: 'bg-purple-100', text: 'text-purple-900' },
    herbicide: { hi: 'खरपतवारनाशक', en: 'Herbicide', bg: 'bg-emerald-100', text: 'text-emerald-900' },
    bactericide: { hi: 'जीवाणुनाशक', en: 'Bactericide', bg: 'bg-teal-100', text: 'text-teal-900' },
    nematicide: { hi: 'कृमिनाशक', en: 'Nematicide', bg: 'bg-rose-100', text: 'text-rose-900' },
    pgr: { hi: 'टॉनिक / PGR', en: 'PGR / Tonic', bg: 'bg-sky-100', text: 'text-sky-900' },
    fertilizer: { hi: 'उर्वरक', en: 'Fertilizer', bg: 'bg-red-100', text: 'text-red-900' },
    seed: { hi: 'प्रमाणित बीज', en: 'Seeds', bg: 'bg-green-100', text: 'text-green-900' },
    growth_promoter: { hi: 'टॉनिक / PGR', en: 'Growth Promoter', bg: 'bg-sky-100', text: 'text-sky-900' },
    farm_tool: { hi: 'कृषि यंत्र', en: 'Tools', bg: 'bg-slate-100', text: 'text-slate-900' },
    cattle_feed: { hi: 'पशु आहार', en: 'Cattle Feed', bg: 'bg-orange-100', text: 'text-orange-900' },
  };

  const catMeta = categoryLabelMap[product.category] || {
    hi: product.category,
    en: product.category,
    bg: 'bg-surface-container',
    text: 'text-on-surface',
  };

  const imageSrc =
    product.imageUrls && product.imageUrls.length > 0
      ? product.imageUrls[0]
      : 'https://placehold.co/400x400/png?text=' + encodeURIComponent(product.name);

  return (
    <div
      data-testid="product-card"
      data-product-id={product.id}
      className="group bg-surface-container-lowest rounded-xl border border-outline-variant/40 shadow-sm hover:shadow-md transition-all flex flex-col overflow-hidden hover:-translate-y-0.5"
    >
      <Link href={`/products/${product.id}`} className="block relative p-4 flex-1 flex flex-col">
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-1 mb-2">
          <span className={`${catMeta.bg} ${catMeta.text} px-2 py-0.5 rounded font-label-sm text-xs font-bold`}>
            {catMeta.hi} ({catMeta.en})
          </span>
          <span className="font-code-md text-xs font-bold text-on-surface-variant bg-surface-container-low px-1.5 py-0.5 rounded">
            {product.brand}
          </span>
        </div>

        {/* Product Photo Container */}
        <div className="relative w-full h-44 bg-surface-container-lowest rounded-lg p-2 flex items-center justify-center my-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageSrc}
            alt={product.name}
            className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
          />
        </div>

        {/* Product Titles */}
        <div className="mt-2">
          <h3 className="font-headline-md text-base md:text-lg font-bold text-on-surface group-hover:text-primary transition-colors line-clamp-1">
            {product.name}
          </h3>
          {product.description && (
            <p className="font-body-sm text-xs text-on-surface-variant line-clamp-2 mt-0.5">
              {product.description}
            </p>
          )}
        </div>

        {/* Dosage Hint if available */}
        {product.dosageInfo && (
          <div className="mt-2 bg-surface-container-low/70 p-1.5 rounded flex items-center gap-1.5 text-on-surface-variant font-label-sm text-[11px]">
            <span className="material-symbols-outlined text-[15px] text-primary">science</span>
            <span className="truncate">मात्रा: {product.dosageInfo}</span>
          </div>
        )}

        {/* Price & Savings Block */}
        <div className="mt-auto pt-3 border-t border-surface-container flex items-baseline justify-between gap-1 flex-wrap">
          <div className="flex items-baseline gap-2">
            <span className="font-price-hero text-xl font-bold text-primary">₹{product.price}</span>
            {product.mrp > product.price && (
              <span className="text-xs text-outline line-through">₹{product.mrp}</span>
            )}
          </div>
          {savings > 0 && (
            <span className="bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-[11px] font-bold px-1.5 py-0.5 rounded">
              बचत ₹{savings}
            </span>
          )}
        </div>

        {/* GST & Stock Row */}
        <div className="mt-2 flex items-center justify-between text-[11px] font-code-md">
          <span className="text-on-surface-variant flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px] text-primary">receipt_long</span>
            GST पक्का बिल
          </span>
          {product.inStock && product.stockQty > 0 ? (
            <span className="text-primary font-bold flex items-center gap-0.5">
              <span className="material-symbols-outlined text-[14px]">check_circle</span>
              उपलब्ध ({product.stockQty})
            </span>
          ) : (
            <span className="text-error font-bold flex items-center gap-0.5">
              <span className="material-symbols-outlined text-[14px]">cancel</span>
              आउट ऑफ स्टॉक
            </span>
          )}
        </div>
      </Link>

      {/* Card Action Button */}
      <div className="p-3 pt-0">
        <button
          onClick={handleAdd}
          disabled={!product.inStock || product.stockQty <= 0 || currentQuantityInCart >= product.stockQty}
          className={`w-full h-10 rounded-lg font-label-md font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm ${
            added
              ? 'bg-secondary text-on-secondary'
              : !product.inStock || product.stockQty <= 0
              ? 'bg-surface-container-high text-outline cursor-not-allowed'
              : 'bg-primary text-on-primary hover:bg-primary-container active:scale-[0.98]'
          }`}
        >
          {added ? (
            <>
              <span className="material-symbols-outlined text-[18px]">done</span>
              <span>कार्ट में जोड़ा गया!</span>
            </>
          ) : !product.inStock || product.stockQty <= 0 ? (
            <span>स्टॉक समाप्त</span>
          ) : (
            <>
              <span className="material-symbols-outlined text-[18px]">add_shopping_cart</span>
              <span>
                {currentQuantityInCart > 0 ? `और जोड़ें (${currentQuantityInCart})` : 'कार्ट में जोड़ें'}
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
