'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export const MobileBottomNav: React.FC = () => {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const { isAuthenticated, openLoginModal } = useAuth();

  // Hide bottom nav on admin routes
  if (pathname && pathname.startsWith('/admin')) {
    return null;
  }

  const currentPath = pathname || '';
  const isHome = currentPath === '/';
  const isProducts = currentPath.startsWith('/products');
  const isCart = currentPath === '/cart';
  const isProfile = currentPath.startsWith('/profile') || currentPath.startsWith('/orders');

  return (
    <nav
      id="mobile-bottom-nav"
      aria-label="Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 md:hidden pb-safe bg-surface/95 backdrop-blur-xl border-t border-outline-variant/30 shadow-[0_-2px_12px_rgba(0,0,0,0.06)]"
    >
      <div className="flex items-center justify-around h-16 px-1">
        {/* Home */}
        <Link
          href="/"
          id="mobile-nav-home"
          className={`flex flex-col items-center justify-center min-h-[48px] min-w-[56px] flex-1 py-1 transition-colors ${
            isHome ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span
            className="material-symbols-outlined text-[24px]"
            style={{ fontVariationSettings: isHome ? "'FILL' 1" : "'FILL' 0" }}
          >
            agriculture
          </span>
          <span className="font-label-sm text-[11px] mt-0.5 tracking-tight">होम</span>
        </Link>

        {/* Products */}
        <Link
          href="/products"
          id="mobile-nav-products"
          className={`flex flex-col items-center justify-center min-h-[48px] min-w-[56px] flex-1 py-1 transition-colors ${
            isProducts ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span
            className="material-symbols-outlined text-[24px]"
            style={{ fontVariationSettings: isProducts ? "'FILL' 1" : "'FILL' 0" }}
          >
            category
          </span>
          <span className="font-label-sm text-[11px] mt-0.5 tracking-tight">उत्पाद</span>
        </Link>

        {/* Cart */}
        <Link
          href="/cart"
          id="mobile-nav-cart"
          className={`relative flex flex-col items-center justify-center min-h-[48px] min-w-[56px] flex-1 py-1 transition-colors ${
            isCart ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <div className="relative flex items-center justify-center">
            <span
              className="material-symbols-outlined text-[24px]"
              style={{ fontVariationSettings: isCart ? "'FILL' 1" : "'FILL' 0" }}
            >
              shopping_bag
            </span>
            {itemCount > 0 && (
              <span
                id="mobile-cart-badge-count"
                className="absolute -top-1 -right-2 bg-secondary text-on-secondary font-code-md text-[10px] leading-tight px-1.5 py-0.5 rounded-full font-bold shadow-sm"
              >
                {itemCount}
              </span>
            )}
          </div>
          <span className="font-label-sm text-[11px] mt-0.5 tracking-tight">टोकरी</span>
        </Link>

        {/* Account / Profile */}
        {isAuthenticated ? (
          <Link
            href="/profile"
            id="mobile-nav-profile"
            className={`flex flex-col items-center justify-center min-h-[48px] min-w-[56px] flex-1 py-1 transition-colors ${
              isProfile ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span
              className="material-symbols-outlined text-[24px]"
              style={{ fontVariationSettings: isProfile ? "'FILL' 1" : "'FILL' 0" }}
            >
              account_circle
            </span>
            <span className="font-label-sm text-[11px] mt-0.5 tracking-tight">खाता</span>
          </Link>
        ) : (
          <button
            onClick={() => openLoginModal('/profile')}
            id="mobile-bottom-nav-login-btn"
            className={`flex flex-col items-center justify-center min-h-[48px] min-w-[56px] flex-1 py-1 transition-colors ${
              isProfile ? 'text-primary font-bold' : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            <span className="material-symbols-outlined text-[24px]">account_circle</span>
            <span className="font-label-sm text-[11px] mt-0.5 tracking-tight">लॉगिन</span>
          </button>
        )}
      </div>
    </nav>
  );
};
