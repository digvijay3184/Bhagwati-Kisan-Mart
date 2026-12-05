'use client';

import React, { Suspense, useEffect, useState, useMemo } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Header } from '../../components/Header';
import { Footer } from '../../components/Footer';
import { ProductCard } from '../../components/ProductCard';
import { productsApi, ProductFilterMeta } from '../../lib/api/products';
import { Product, ProductCategory, ProductsMeta } from '../../lib/api/types';

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // URL Query State
  const initialCategory = (searchParams.get('category') as ProductCategory) || undefined;
  const initialSearch = searchParams.get('search') || '';
  const initialBrand = searchParams.get('brand') || '';
  const initialMaxPrice = searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined;
  const initialInStock = searchParams.get('inStockOnly') === 'true';
  const initialSort = (searchParams.get('sortBy') as 'default' | 'price_asc' | 'price_desc' | 'name_asc') || 'default';
  const currentPage = parseInt(searchParams.get('page') || '1', 10);

  // Data State
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<ProductsMeta>({ total: 0, page: 1, limit: 12, totalPages: 1 });
  const [filterMeta, setFilterMeta] = useState<ProductFilterMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Active Filter States
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | undefined>(initialCategory);
  const [selectedBrands, setSelectedBrands] = useState<string[]>(initialBrand ? initialBrand.split(',').filter(Boolean) : []);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(initialMaxPrice);
  const [inStockOnly, setInStockOnly] = useState<boolean>(initialInStock);
  const [sortBy, setSortBy] = useState<'default' | 'price_asc' | 'price_desc' | 'name_asc'>(initialSort);
  const [searchInput, setSearchInput] = useState<string>(initialSearch);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Master Categories Definition (aligned with DB constraint)
  const categories: { id?: ProductCategory; hi: string; en: string; icon: string }[] = [
    { id: undefined, hi: 'सभी उत्पाद', en: 'All Products', icon: 'apps' },
    { id: 'insecticide', hi: 'कीटनाशक', en: 'Insecticides', icon: 'pest_control' },
    { id: 'fungicide', hi: 'फफूंदनाशक', en: 'Fungicides', icon: 'coronavirus' },
    { id: 'herbicide', hi: 'खरपतवारनाशक', en: 'Herbicides', icon: 'grass' },
    { id: 'bactericide', hi: 'जीवाणुनाशक', en: 'Bactericides', icon: 'biotech' },
    { id: 'nematicide', hi: 'कृमिनाशक', en: 'Nematicides', icon: 'bug_report' },
    { id: 'pgr', hi: 'टॉनिक / PGR', en: 'PGR / Tonics', icon: 'eco' },
    { id: 'fertilizer', hi: 'खाद व उर्वरक', en: 'Fertilizers', icon: 'agriculture' },
    { id: 'seed', hi: 'प्रमाणित बीज', en: 'Seeds', icon: 'spa' },
  ];

  // Target Crop Shortcuts
  const targetCrops = [
    { label: '🌾 धान (Paddy)', query: 'धान' },
    { label: '🎋 गन्ना (Sugarcane)', query: 'गन्ना' },
    { label: '🌽 मक्का (Maize)', query: 'मक्का' },
    { label: '🥦 सब्जी (Vegetables)', query: 'सब्जी' },
    { label: '🌾 गेहूं (Wheat)', query: 'गेहूं' },
  ];

  // Load Filter Metadata (Categories, Brands, Price Range) once
  useEffect(() => {
    productsApi
      .getFilters()
      .then((data) => setFilterMeta(data))
      .catch((err) => console.warn('Could not fetch filter metadata:', err));
  }, []);

  // Synchronize state when URL changes externally
  useEffect(() => {
    setSelectedCategory(initialCategory);
    setSearchInput(initialSearch);
    setSelectedBrands(initialBrand ? initialBrand.split(',').filter(Boolean) : []);
    setMaxPrice(initialMaxPrice);
    setInStockOnly(initialInStock);
    setSortBy(initialSort);
  }, [initialCategory, initialSearch, initialBrand, initialMaxPrice, initialInStock, initialSort]);

  // Push filter changes to URL
  const updateUrlParams = (updates: {
    category?: ProductCategory;
    search?: string;
    brand?: string[];
    maxPrice?: number;
    inStockOnly?: boolean;
    sortBy?: string;
    page?: number;
  }) => {
    const params = new URLSearchParams();

    const cat = updates.category !== undefined ? updates.category : selectedCategory;
    if (cat) params.set('category', cat);

    const q = updates.search !== undefined ? updates.search : searchInput;
    if (q) params.set('search', q);

    const b = updates.brand !== undefined ? updates.brand : selectedBrands;
    if (b && b.length > 0) params.set('brand', b.join(','));

    const p = updates.maxPrice !== undefined ? updates.maxPrice : maxPrice;
    if (p && (!filterMeta || p < filterMeta.priceRange.max)) {
      params.set('maxPrice', p.toString());
    }

    const stk = updates.inStockOnly !== undefined ? updates.inStockOnly : inStockOnly;
    if (stk) params.set('inStockOnly', 'true');

    const s = updates.sortBy !== undefined ? updates.sortBy : sortBy;
    if (s && s !== 'default') params.set('sortBy', s);

    const pg = updates.page !== undefined ? updates.page : 1;
    if (pg > 1) params.set('page', pg.toString());

    router.push(`/products?${params.toString()}`);
  };

  // Fetch Products based on current filters
  useEffect(() => {
    setLoading(true);
    setError(null);

    productsApi
      .getProducts({
        page: currentPage,
        limit: 12,
        category: selectedCategory,
        brand: selectedBrands.length > 0 ? selectedBrands.join(',') : undefined,
        search: searchInput || undefined,
        maxPrice: maxPrice,
        inStockOnly: inStockOnly,
        sortBy: sortBy,
      })
      .then((res) => {
        setProducts(res.items);
        setMeta(res.meta);
      })
      .catch((err) => setError(err.message || 'उत्पाद लोड करने में असमर्थ।'))
      .finally(() => setLoading(false));
  }, [selectedCategory, selectedBrands, searchInput, maxPrice, inStockOnly, sortBy, currentPage]);

  // Handlers
  const handleCategorySelect = (cat?: ProductCategory) => {
    setSelectedCategory(cat);
    updateUrlParams({ category: cat, page: 1 });
  };

  const handleBrandToggle = (brandName: string) => {
    const updated = selectedBrands.includes(brandName)
      ? selectedBrands.filter((b) => b !== brandName)
      : [...selectedBrands, brandName];
    setSelectedBrands(updated);
    updateUrlParams({ brand: updated, page: 1 });
  };

  const handlePriceChange = (val: number) => {
    setMaxPrice(val);
    updateUrlParams({ maxPrice: val, page: 1 });
  };

  const handleInStockToggle = (checked: boolean) => {
    setInStockOnly(checked);
    updateUrlParams({ inStockOnly: checked, page: 1 });
  };

  const handleSortChange = (newSort: 'default' | 'price_asc' | 'price_desc' | 'name_asc') => {
    setSortBy(newSort);
    updateUrlParams({ sortBy: newSort, page: 1 });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateUrlParams({ search: searchInput.trim(), page: 1 });
  };

  const handleClearSearch = () => {
    setSearchInput('');
    updateUrlParams({ search: '', page: 1 });
  };

  const handleResetAllFilters = () => {
    setSelectedCategory(undefined);
    setSelectedBrands([]);
    setMaxPrice(undefined);
    setInStockOnly(false);
    setSortBy('default');
    setSearchInput('');
    router.push('/products');
  };

  const handlePageChange = (newPage: number) => {
    updateUrlParams({ page: newPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Active filter count
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (selectedCategory) count++;
    if (selectedBrands.length > 0) count += selectedBrands.length;
    if (maxPrice && (!filterMeta || maxPrice < filterMeta.priceRange.max)) count++;
    if (inStockOnly) count++;
    if (searchInput) count++;
    return count;
  }, [selectedCategory, selectedBrands, maxPrice, filterMeta, inStockOnly, searchInput]);

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Header />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 md:px-margin-desktop py-space-lg flex flex-col gap-space-lg mobile-nav-clearance">
        {/* Breadcrumb & Trust Banner */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-xs font-label-sm text-on-surface-variant">
            <span className="hover:text-primary cursor-pointer transition-colors" onClick={() => router.push('/')}>
              होम
            </span>
            <span>/</span>
            <span className="text-primary font-bold">कृषि उत्पाद कैटलॉग</span>
            {selectedCategory && (
              <>
                <span>/</span>
                <span className="text-on-surface font-semibold">
                  {categories.find((c) => c.id === selectedCategory)?.hi}
                </span>
              </>
            )}
          </div>

          {/* Hero Header Card */}
          <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-2xl p-4 md:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-secondary-fixed text-on-secondary-fixed-variant font-label-sm text-[11px] font-bold uppercase tracking-wider">
                  रासायनिक एवं उर्वरक केंद्र
                </span>
                <span className="flex items-center gap-1 text-primary text-xs font-label-sm font-semibold">
                  <span className="material-symbols-outlined text-[16px]">verified</span>
                  CIB&amp;RC अनुशंसित स्टॉक
                </span>
              </div>
              <h1 className="font-headline-xl text-2xl md:text-3xl text-primary font-bold tracking-tight mt-1">
                {searchInput
                  ? `खोज परिणाम: "${searchInput}"`
                  : selectedCategory
                  ? `${categories.find((c) => c.id === selectedCategory)?.hi} (${categories.find((c) => c.id === selectedCategory)?.en})`
                  : 'सम्पूर्ण कृषि उत्पाद संकलन'}
              </h1>
              <p className="font-body-sm text-xs md:text-sm text-on-surface-variant max-w-2xl">
                100% पक्का जीएसटी बिल, प्रामाणिक कृषि रसायन, बीज व खाद। मंडी पिकअप व गाँव-गाँव सुरक्षित आपूर्ति।
              </p>
            </div>

            {/* Quick Badges */}
            <div className="flex items-center gap-3 bg-surface-container-low px-4 py-2.5 rounded-xl border border-outline-variant/20 shrink-0">
              <div className="flex flex-col border-r pr-3 border-outline-variant/30">
                <span className="text-[10px] uppercase font-code-md text-on-surface-variant">मंडी पिकअप</span>
                <span className="text-sm font-bold text-primary font-headline-md">15 मिनट</span>
              </div>
              <div className="flex flex-col border-r pr-3 border-outline-variant/30">
                <span className="text-[10px] uppercase font-code-md text-on-surface-variant">कुल उत्पाद</span>
                <span className="text-sm font-bold text-secondary font-headline-md">{meta.total}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-code-md text-on-surface-variant">जीएसटी बिल</span>
                <span className="text-xs font-bold text-primary flex items-center gap-0.5">
                  <span className="material-symbols-outlined text-[14px]">receipt_long</span> 100% पक्का
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Target Crop Recommendation Chips */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-xs font-label-sm text-on-surface-variant whitespace-nowrap flex items-center gap-1 mr-1">
            <span className="material-symbols-outlined text-[16px] text-primary">psychiatry</span>
            फसल अनुसार खोजें:
          </span>
          {targetCrops.map((crop) => (
            <button
              key={crop.query}
              onClick={() => {
                setSearchInput(crop.query);
                updateUrlParams({ search: crop.query, page: 1 });
              }}
              className={`px-3 py-1 rounded-full text-xs font-label-sm whitespace-nowrap transition-colors border ${
                searchInput === crop.query
                  ? 'bg-primary text-on-primary border-primary font-bold shadow-sm'
                  : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-low border-outline-variant/30'
              }`}
            >
              {crop.label}
            </button>
          ))}
        </div>

        {/* Controls Bar: Search Input, Mobile Filter Trigger, Sort */}
        <div className="bg-surface-container-low rounded-xl p-3 border border-outline-variant/30 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
          {/* Integrated Search Input */}
          <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="कैटलॉग में उत्पाद खोजें... (Search catalog...)"
              className="w-full bg-surface-container-lowest border border-outline-variant/40 rounded-lg pl-9 pr-9 py-2 text-xs text-on-surface placeholder:text-outline focus:outline-none focus:border-primary font-body-sm shadow-xs transition-colors"
            />
            <span className="material-symbols-outlined absolute left-2.5 top-2.5 text-[18px] text-outline">
              search
            </span>
            {searchInput && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="absolute right-2.5 top-2 text-outline hover:text-on-surface text-[18px]"
              >
                <span className="material-symbols-outlined text-[18px]">cancel</span>
              </button>
            )}
          </form>

          {/* Right Controls: Sort & Mobile Filter */}
          <div className="flex items-center justify-between md:justify-end gap-2 text-xs">
            {/* Mobile Filter Button */}
            <button
              id="mobile-filter-toggle-btn"
              onClick={() => setMobileFilterOpen(true)}
              className="lg:hidden flex items-center gap-1.5 px-3 py-2 bg-surface-container-lowest border border-outline-variant/40 rounded-lg font-label-sm text-primary font-bold shadow-xs hover:bg-surface-container"
            >
              <span className="material-symbols-outlined text-[18px]">tune</span>
              <span>फ़िल्टर</span>
              {activeFilterCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-primary text-on-primary text-[10px] flex items-center justify-center font-bold">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-on-surface-variant hidden sm:inline">क्रमबद्ध करें:</span>
              <select
                value={sortBy}
                onChange={(e) => handleSortChange(e.target.value as any)}
                className="bg-surface-container-lowest border border-outline-variant/40 rounded-lg px-2.5 py-2 text-xs font-label-sm text-on-surface outline-none focus:border-primary cursor-pointer shadow-xs"
              >
                <option value="default">अनुशंसित (Default)</option>
                <option value="price_asc">मूल्य: कम से अधिक (Low to High)</option>
                <option value="price_desc">मूल्य: अधिक से कम (High to Low)</option>
                <option value="name_asc">नाम: अ से ज्ञ (Name: A to Z)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Active Filter Tags Bar (If Any Filter Applied) */}
        {activeFilterCount > 0 && (
          <div className="flex items-center gap-2 flex-wrap bg-surface-container-lowest p-2.5 rounded-xl border border-outline-variant/30 text-xs">
            <span className="text-on-surface-variant font-label-sm font-semibold flex items-center gap-1">
              <span className="material-symbols-outlined text-[15px] text-primary">filter_alt</span>
              सक्रिय फ़िल्टर:
            </span>

            {selectedCategory && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 font-label-sm">
                <span>{categories.find((c) => c.id === selectedCategory)?.hi}</span>
                <button
                  onClick={() => handleCategorySelect(undefined)}
                  className="hover:opacity-75 focus:outline-none"
                >
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </span>
            )}

            {selectedBrands.map((b) => (
              <span
                key={b}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary/10 text-secondary border border-secondary/20 font-label-sm"
              >
                <span>{b}</span>
                <button onClick={() => handleBrandToggle(b)} className="hover:opacity-75 focus:outline-none">
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </span>
            ))}

            {maxPrice && filterMeta && maxPrice < filterMeta.priceRange.max && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface border border-outline-variant/40 font-label-sm">
                <span>₹{maxPrice} तक</span>
                <button
                  onClick={() => handlePriceChange(filterMeta.priceRange.max)}
                  className="hover:opacity-75 focus:outline-none"
                >
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </span>
            )}

            {inStockOnly && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 font-label-sm">
                <span>केवल स्टॉक में</span>
                <button onClick={() => handleInStockToggle(false)} className="hover:opacity-75 focus:outline-none">
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </span>
            )}

            {searchInput && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-high text-on-surface border border-outline-variant/40 font-label-sm">
                <span>"{searchInput}"</span>
                <button onClick={handleClearSearch} className="hover:opacity-75 focus:outline-none">
                  <span className="material-symbols-outlined text-[14px]">close</span>
                </button>
              </span>
            )}

            <button
              onClick={handleResetAllFilters}
              className="text-error font-label-sm font-bold hover:underline ml-auto text-[11px]"
            >
              सभी हटाएं (Clear All)
            </button>
          </div>
        )}

        {/* Catalog Main Body: Left Sidebar + Right Products Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Left Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 space-y-4 sticky top-28">
            {/* Filter Header Box */}
            <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 shadow-xs flex items-center justify-between">
              <span className="font-headline-md text-sm text-on-surface flex items-center gap-1.5 font-bold">
                <span className="material-symbols-outlined text-primary text-[20px]">tune</span>
                फ़िल्टर विकल्प (Filters)
              </span>
              {activeFilterCount > 0 && (
                <button
                  onClick={handleResetAllFilters}
                  className="text-xs text-error font-label-sm hover:underline font-bold"
                >
                  सभी हटाएं
                </button>
              )}
            </div>

            {/* Filter 1: Categories */}
            <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 shadow-xs space-y-2">
              <div className="flex items-center justify-between font-label-md text-xs text-on-surface font-bold">
                <span>उत्पाद श्रेणी (Category)</span>
                <span className="material-symbols-outlined text-[16px] text-outline">category</span>
              </div>
              <div className="space-y-1 pt-1 max-h-56 overflow-y-auto pr-1">
                {categories.map((cat) => {
                  const isSelected = selectedCategory === cat.id;
                  const catCount = filterMeta?.categories.find((c) => c.id === cat.id)?.count;
                  return (
                    <button
                      key={cat.en}
                      onClick={() => handleCategorySelect(cat.id)}
                      className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-label-sm text-left transition-colors ${
                        isSelected
                          ? 'bg-primary text-on-primary font-bold shadow-xs'
                          : 'hover:bg-surface-container-low text-on-surface'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-[16px]">
                          {cat.icon}
                        </span>
                        <span>{cat.hi}</span>
                      </div>
                      {catCount !== undefined && (
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded ${
                            isSelected ? 'bg-white/20 text-on-primary' : 'bg-surface-container-high text-on-surface-variant'
                          }`}
                        >
                          {catCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter 2: Brands / Companies */}
            {filterMeta && filterMeta.brands.length > 0 && (
              <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 shadow-xs space-y-2">
                <div className="flex items-center justify-between font-label-md text-xs text-on-surface font-bold">
                  <span>कंपनी / ब्रांड (Brand)</span>
                  <span className="text-[11px] text-on-surface-variant font-normal">
                    {filterMeta.brands.length} उपलब्ध
                  </span>
                </div>
                <div className="space-y-1 pt-1 max-h-48 overflow-y-auto pr-1">
                  {filterMeta.brands.map((b) => {
                    const isChecked = selectedBrands.includes(b.name);
                    return (
                      <label
                        key={b.name}
                        className="flex items-center justify-between text-xs font-body-sm text-on-surface cursor-pointer p-1.5 rounded hover:bg-surface-container-low transition-colors"
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleBrandToggle(b.name)}
                            className="w-4 h-4 accent-primary rounded cursor-pointer"
                          />
                          <span>{b.name}</span>
                        </div>
                        <span className="font-code-md text-[11px] text-on-surface-variant bg-surface-container-low px-1.5 py-0.5 rounded">
                          {b.count}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Filter 3: Price Range */}
            {filterMeta && (
              <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 shadow-xs space-y-3">
                <div className="flex items-center justify-between font-label-md text-xs text-on-surface font-bold">
                  <span>कीमत सीमा (Price Range)</span>
                  <span className="font-code-md text-primary font-bold text-xs">
                    ₹{filterMeta.priceRange.min} - ₹{maxPrice ?? filterMeta.priceRange.max}
                  </span>
                </div>

                <input
                  type="range"
                  min={filterMeta.priceRange.min}
                  max={filterMeta.priceRange.max}
                  step={50}
                  value={maxPrice ?? filterMeta.priceRange.max}
                  onChange={(e) => handlePriceChange(Number(e.target.value))}
                  className="w-full accent-primary cursor-pointer"
                />

                {/* Preset Price Chips */}
                <div className="grid grid-cols-2 gap-1.5 pt-1 text-[11px]">
                  <button
                    onClick={() => handlePriceChange(500)}
                    className="px-2 py-1 bg-surface-container text-on-surface rounded hover:bg-surface-container-high transition-colors"
                  >
                    ₹500 तक
                  </button>
                  <button
                    onClick={() => handlePriceChange(1000)}
                    className="px-2 py-1 bg-surface-container text-on-surface rounded hover:bg-surface-container-high transition-colors"
                  >
                    ₹1,000 तक
                  </button>
                  <button
                    onClick={() => handlePriceChange(2000)}
                    className="px-2 py-1 bg-surface-container text-on-surface rounded hover:bg-surface-container-high transition-colors"
                  >
                    ₹2,000 तक
                  </button>
                  <button
                    onClick={() => handlePriceChange(filterMeta.priceRange.max)}
                    className="px-2 py-1 bg-surface-container text-on-surface rounded hover:bg-surface-container-high transition-colors"
                  >
                    सभी मूल्य
                  </button>
                </div>
              </div>
            )}

            {/* Filter 4: In-Stock Availability */}
            <div className="bg-surface-container-lowest p-4 rounded-xl border border-outline-variant/30 shadow-xs flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-xs font-label-md text-on-surface font-bold">केवल उपलब्ध स्टॉक</span>
                <span className="text-[10px] text-on-surface-variant">आउट-ऑफ-स्टॉक हटाएं</span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => handleInStockToggle(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-outline-variant/50 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          </aside>

          {/* Right Product Grid Column */}
          <div className="col-span-1 lg:col-span-9 flex flex-col gap-4">
            {/* Products Grid */}
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="h-80 bg-surface-container-lowest rounded-xl p-4 animate-pulse border border-outline-variant/20 shadow-xs"
                  />
                ))}
              </div>
            ) : error ? (
              <div className="p-12 text-center bg-surface-container-lowest rounded-2xl border border-error/30 flex flex-col items-center">
                <span className="material-symbols-outlined text-5xl text-error mb-2">cloud_off</span>
                <p className="font-headline-md font-bold text-on-surface">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-4 px-4 py-2 bg-primary text-on-primary rounded-lg font-label-md"
                >
                  पुनः प्रयास करें
                </button>
              </div>
            ) : products.length === 0 ? (
              <div className="p-12 md:p-16 text-center bg-surface-container-lowest rounded-2xl border border-outline-variant/30 flex flex-col items-center shadow-xs">
                <span className="material-symbols-outlined text-6xl text-outline mb-3">inventory_2</span>
                <h3 className="font-headline-md font-bold text-on-surface text-lg md:text-xl">
                  कोई उत्पाद नहीं मिला (No Products Found)
                </h3>
                <p className="font-body-sm text-xs md:text-sm text-on-surface-variant max-w-sm mt-1">
                  आपके द्वारा चुने गए फ़िल्टर या खोज के अनुरूप वर्तमान में कोई कृषि उत्पाद उपलब्ध नहीं है।
                </p>
                <button
                  onClick={handleResetAllFilters}
                  className="mt-5 px-5 py-2.5 bg-primary text-on-primary rounded-xl font-label-md font-bold flex items-center gap-2 shadow-sm hover:bg-primary-container transition-all"
                >
                  <span className="material-symbols-outlined text-[18px]">restart_alt</span>
                  सम्पूर्ण कैटलॉग देखें (Reset All Filters)
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}

            {/* Pagination Bar */}
            {meta.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-4 pb-8">
                <button
                  disabled={meta.page <= 1}
                  onClick={() => handlePageChange(meta.page - 1)}
                  className="px-4 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/30 font-label-md text-xs disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface-container-low transition-colors shadow-xs"
                >
                  पिछला (Previous)
                </button>
                <span className="font-code-md text-xs px-3 py-2 bg-surface-container-low rounded-lg border border-outline-variant/20">
                  पेज {meta.page} / {meta.totalPages}
                </span>
                <button
                  disabled={meta.page >= meta.totalPages}
                  onClick={() => handlePageChange(meta.page + 1)}
                  className="px-4 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/30 font-label-md text-xs disabled:opacity-40 disabled:cursor-not-allowed hover:bg-surface-container-low transition-colors shadow-xs"
                >
                  अगला (Next)
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Filters Slide-Up Drawer / Modal */}
      {mobileFilterOpen && (
        <div id="mobile-filter-drawer" className="fixed inset-0 z-50 flex flex-col justify-end bg-black/50 backdrop-blur-xs lg:hidden">
          <div className="bg-surface-container-lowest rounded-t-2xl max-h-[85vh] flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom duration-200">
            {/* Drawer Header */}
            <div className="p-4 border-b border-outline-variant/30 flex items-center justify-between bg-surface-container-low">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary">tune</span>
                <span className="font-headline-md font-bold text-sm text-on-surface">फ़िल्टर विकल्प</span>
                {activeFilterCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-primary text-on-primary text-[10px] flex items-center justify-center font-bold">
                    {activeFilterCount}
                  </span>
                )}
              </div>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-surface-container"
              >
                <span className="material-symbols-outlined text-outline">close</span>
              </button>
            </div>

            {/* Drawer Scrollable Content */}
            <div className="p-4 overflow-y-auto space-y-4 text-xs">
              {/* Category */}
              <div>
                <span className="font-bold text-on-surface block mb-2 font-label-md">श्रेणी (Category)</span>
                <div className="grid grid-cols-2 gap-1.5">
                  {categories.map((cat) => {
                    const isSelected = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.en}
                        onClick={() => handleCategorySelect(cat.id)}
                        className={`p-2 rounded-lg text-left text-xs font-label-sm border transition-colors flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-primary text-on-primary border-primary font-bold shadow-xs'
                            : 'bg-surface-container-low border-outline-variant/30 text-on-surface'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[15px]">{cat.icon}</span>
                        <span className="truncate">{cat.hi}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Brands */}
              {filterMeta && filterMeta.brands.length > 0 && (
                <div>
                  <span className="font-bold text-on-surface block mb-2 font-label-md">कंपनी / ब्रांड (Brand)</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {filterMeta.brands.map((b) => {
                      const isChecked = selectedBrands.includes(b.name);
                      return (
                        <button
                          key={b.name}
                          onClick={() => handleBrandToggle(b.name)}
                          className={`p-2 rounded-lg text-left text-xs font-label-sm border transition-colors flex items-center justify-between ${
                            isChecked
                              ? 'bg-secondary/15 text-secondary border-secondary font-bold'
                              : 'bg-surface-container-low border-outline-variant/30 text-on-surface'
                          }`}
                        >
                          <span className="truncate">{b.name}</span>
                          <span className="text-[10px] font-code-md opacity-70">({b.count})</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Price Range */}
              {filterMeta && (
                <div>
                  <div className="flex items-center justify-between font-bold text-on-surface mb-2 font-label-md">
                    <span>कीमत सीमा (Price)</span>
                    <span className="font-code-md text-primary font-bold">
                      ₹{filterMeta.priceRange.min} - ₹{maxPrice ?? filterMeta.priceRange.max}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={filterMeta.priceRange.min}
                    max={filterMeta.priceRange.max}
                    step={50}
                    value={maxPrice ?? filterMeta.priceRange.max}
                    onChange={(e) => handlePriceChange(Number(e.target.value))}
                    className="w-full accent-primary cursor-pointer mb-2"
                  />
                  <div className="grid grid-cols-4 gap-1 text-[10px]">
                    <button
                      onClick={() => handlePriceChange(500)}
                      className="p-1.5 bg-surface-container text-on-surface rounded text-center"
                    >
                      ₹500
                    </button>
                    <button
                      onClick={() => handlePriceChange(1000)}
                      className="p-1.5 bg-surface-container text-on-surface rounded text-center"
                    >
                      ₹1,000
                    </button>
                    <button
                      onClick={() => handlePriceChange(2000)}
                      className="p-1.5 bg-surface-container text-on-surface rounded text-center"
                    >
                      ₹2,000
                    </button>
                    <button
                      onClick={() => handlePriceChange(filterMeta.priceRange.max)}
                      className="p-1.5 bg-surface-container text-on-surface rounded text-center"
                    >
                      सभी
                    </button>
                  </div>
                </div>
              )}

              {/* In-Stock Toggle */}
              <div className="flex items-center justify-between p-3 bg-surface-container-low rounded-xl">
                <div>
                  <span className="font-bold text-on-surface block font-label-md">केवल उपलब्ध स्टॉक</span>
                  <span className="text-[10px] text-on-surface-variant">आउट-ऑफ-स्टॉक हटाएं</span>
                </div>
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => handleInStockToggle(e.target.checked)}
                  className="w-5 h-5 accent-primary cursor-pointer rounded"
                />
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-4 border-t border-outline-variant/30 flex items-center gap-2 bg-surface-container-low">
              <button
                onClick={handleResetAllFilters}
                className="flex-1 py-2.5 rounded-xl border border-outline-variant/40 bg-surface-container-lowest font-label-md font-bold text-on-surface hover:bg-surface-container"
              >
                सभी हटाएं
              </button>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="flex-1 py-2.5 rounded-xl bg-primary text-on-primary font-label-md font-bold hover:bg-primary-container shadow-xs"
              >
                लागू करें ({meta.total} उत्पाद)
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface p-8 text-center flex flex-col items-center justify-center">
          <span className="material-symbols-outlined text-4xl text-primary animate-spin mb-2">progress_activity</span>
          <p className="font-headline-md text-sm text-on-surface">कैटलॉग लोड हो रहा है...</p>
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
