'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { ProductCard } from '../components/ProductCard';
import { productsApi } from '../lib/api/products';
import { Product, ProductCategory } from '../lib/api/types';

export default function HomePage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');

  // Dosage Calculator State
  const [calcCrop, setCalcCrop] = useState('paddy');
  const [calcPest, setCalcPest] = useState('borer');
  const [calcAcres, setCalcAcres] = useState(1);
  const [calcUnit, setCalcUnit] = useState('acre');
  const [calcResult, setCalcResult] = useState({
    chemical: 'FMC Coragen (क्लोरेंट्रानिलीप्रोल 18.5% SC)',
    dose: '60 मिली (150L पानी)',
    tanks: 'प्रति 15 लीटर नैपसैक टंकी में मात्र 6 मिली दवा मिलाएं।',
  });

  useEffect(() => {
    productsApi
      .getProducts({ limit: 8 })
      .then((res) => setProducts(res.items))
      .catch((err) => setError(err.message || 'उत्पाद लोड करने में असमर्थ।'))
      .finally(() => setLoading(false));
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchInput.trim())}`);
    } else {
      router.push('/products');
    }
  };

  const setPromptSearch = (term: string) => {
    router.push(`/products?search=${encodeURIComponent(term)}`);
  };

  const handleCalculateDose = () => {
    // Normalization to acres
    const multiplier = calcUnit === 'bigha' ? 0.2 : calcUnit === 'hectare' ? 2.47 : 1;
    const effectiveAcres = calcAcres * multiplier;

    if (calcPest === 'borer') {
      const ml = Math.round(60 * effectiveAcres);
      const waterL = Math.round(150 * effectiveAcres);
      setCalcResult({
        chemical: 'FMC Coragen (क्लोरेंट्रानिलीप्रोल 18.5% SC)',
        dose: `${ml} मिली (${waterL}L पानी)`,
        tanks: `प्रति 15 लीटर स्प्रे टंकी में 6 मिली दवा मिलाएं (कुल ${Math.round(waterL / 15)} टंकियां)।`,
      });
    } else if (calcPest === 'blight') {
      const g = Math.round(500 * effectiveAcres);
      const waterL = Math.round(150 * effectiveAcres);
      setCalcResult({
        chemical: 'Indofil M-45 (मैंकोज़ेब 75% WP)',
        dose: `${g} ग्राम (${waterL}L पानी)`,
        tanks: `प्रति 15 लीटर स्प्रे टंकी में 50 ग्राम दवा मिलाएं (कुल ${Math.round(waterL / 15)} टंकियां)।`,
      });
    } else if (calcPest === 'hopper') {
      const g = Math.round(100 * effectiveAcres);
      const waterL = Math.round(150 * effectiveAcres);
      setCalcResult({
        chemical: 'Chess / Pymetrozine 50% WG',
        dose: `${g} ग्राम (${waterL}L पानी)`,
        tanks: `प्रति 15 लीटर स्प्रे टंकी में 10 ग्राम दवा मिलाकर तने के पास छिड़कें।`,
      });
    } else {
      const ml = Math.round(500 * effectiveAcres);
      const waterL = Math.round(150 * effectiveAcres);
      setCalcResult({
        chemical: 'Roundup Glyphosate 41% SL',
        dose: `${ml} मिली (${waterL}L पानी)`,
        tanks: `प्रति 15 लीटर स्प्रे टंकी में 50 मिली दवा मिलाकर खरपतवार पर सीधे स्प्रे करें।`,
      });
    }
  };

  const categories: { id: ProductCategory; hi: string; en: string; count: string; icon: string; bg: string; text: string; desc: string }[] = [
    {
      id: 'insecticide',
      hi: 'कीटनाशक',
      en: 'Insecticides',
      count: '340+ दवाएं',
      icon: 'pest_control',
      bg: 'bg-amber-100',
      text: 'text-amber-800',
      desc: 'सुंडी, माहू, तना छेदक, सफेद मक्खी, थ्रिप्स व दीमक नाशक मूल फार्मूले।',
    },
    {
      id: 'fungicide',
      hi: 'फफूंदनाशक',
      en: 'Fungicides',
      count: '185+ दवाएं',
      icon: 'coronavirus',
      bg: 'bg-purple-100',
      text: 'text-purple-800',
      desc: 'झुलसा रोग, शीथ ब्लाइट, डाउनी मिल्ड्यू, टिक्का व जड़ सड़न निवारक।',
    },
    {
      id: 'herbicide',
      hi: 'खरपतवारनाशक',
      en: 'Herbicides',
      count: '120+ दवाएं',
      icon: 'grass',
      bg: 'bg-emerald-100',
      text: 'text-emerald-800',
      desc: 'मोथा, बथुआ, गुल्ली डंडा व चौड़ी/सकरी पत्ती घास नाशक चयनात्मक स्प्रे।',
    },
    {
      id: 'fertilizer',
      hi: 'खाद व उर्वरक',
      en: 'Fertilizers',
      count: 'सरकारी दरें',
      icon: 'compost',
      bg: 'bg-red-100',
      text: 'text-red-800',
      desc: 'नीम लेपित यूरिया, नैनो डीएपी, पोटाश (MOP), एनपीके व सल्फर।',
    },
    {
      id: 'seed',
      hi: 'उन्नत बीज',
      en: 'Hybrid Seeds',
      count: 'प्रमाणित लॉट',
      icon: 'spa',
      bg: 'bg-green-100',
      text: 'text-green-800',
      desc: 'उच्च पैदावार धान, गेहूं, सरसों, मक्का, बाजरा व संकर सब्जी बीज।',
    },
    {
      id: 'pgr',
      hi: 'टॉनिक / PGR',
      en: 'Plant Growth',
      count: '95+ फॉर्मूले',
      icon: 'eco',
      bg: 'bg-sky-100',
      text: 'text-sky-800',
      desc: 'फूल-फल वर्धक, फुटाव टॉनिक, समुद्री शैवाल (Seaweed) व सूक्ष्म पोषक तत्व।',
    },
    {
      id: 'bactericide',
      hi: 'जीवाणुनाशक',
      en: 'Bactericides',
      count: 'विशेष दवाएं',
      icon: 'biotech',
      bg: 'bg-teal-100',
      text: 'text-teal-800',
      desc: 'बैक्टीरियल ब्लाइट, तना गलन व जीवाणु जनित रोगों के प्रभावी नियंत्रण।',
    },
    {
      id: 'nematicide',
      hi: 'कृमिनाशक',
      en: 'Nematicides',
      count: 'जड़ सुरक्षा',
      icon: 'bug_report',
      bg: 'bg-rose-100',
      text: 'text-rose-800',
      desc: 'जड़ गांठ सूत्रकृमि (Root-knot nematode) व मृदा जनित कीटों से संपूर्ण बचाव।',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Header />

      <main className="flex-1 flex flex-col mobile-nav-clearance">
        {/* Top Trust & Depot Credentials Bar */}
        <section className="w-full bg-surface-container-low px-4 md:px-margin-desktop py-space-sm border-b border-outline-variant/20">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-space-sm text-on-surface">
            <div className="flex flex-wrap items-center gap-space-md">
              <div className="flex items-center gap-space-xs bg-surface-container-lowest px-space-sm py-1 rounded-lg shadow-sm border border-outline-variant/30">
                <span className="material-symbols-outlined text-primary text-[18px]">verified</span>
                <span className="font-label-md text-label-md font-bold text-primary">CIB&amp;RC अधिकृत केंद्र</span>
                <span className="font-code-md text-xs text-on-surface-variant">Lic. No. UP/AGR/2016/982</span>
              </div>
              <div className="flex items-center gap-space-xs text-on-surface-variant font-body-sm text-xs">
                <span className="material-symbols-outlined text-secondary text-[18px]">workspace_premium</span>
                <span>100% पक्का बिल • केवल ओरिजिनल कंपनी उत्पाद</span>
              </div>
            </div>
            <div className="flex items-center gap-space-md font-label-sm text-xs">
              <span className="flex items-center gap-space-xs text-on-surface-variant">
                <span className="material-symbols-outlined text-[16px] text-primary">pin_drop</span>
                मण्डी रोड, मुख्य बाज़ार, उत्तर प्रदेश (शाखा कोड: 09-UP)
              </span>
              <span className="bg-primary-container text-on-primary px-space-xs py-0.5 rounded font-code-md text-xs">
                प्रातः 8 AM - 8 PM
              </span>
            </div>
          </div>
        </section>

        {/* Hero & Search Section */}
        <section className="w-full bg-gradient-to-b from-surface-container-low via-surface-container-lowest to-surface px-4 md:px-margin-desktop pt-space-lg pb-space-xl">
          <div className="max-w-7xl mx-auto flex flex-col gap-space-lg">
            {/* Title & Assurance Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md">
              <div>
                <div className="inline-flex items-center gap-space-xs bg-primary/10 text-primary px-space-sm py-space-xs rounded-full font-label-sm text-xs font-bold mb-space-xs">
                  <span className="material-symbols-outlined text-[15px]">eco</span>
                  उत्तर प्रदेश के किसानों की विश्वसनीय कृषि रक्षा दुकान
                </div>
                <h1 className="font-headline-xl text-headline-xl text-primary font-extrabold tracking-tight">
                  असली कीटनाशक, बीज व खाद • सीधे डिपो से पक्के बिल पर
                </h1>
                <p className="font-body-lg text-body-lg text-on-surface-variant max-w-3xl mt-space-xs">
                  नकली दवाओं और घटिया मिलावट से अपनी फसल बचाएं। FMC, Bayer, Syngenta, UPL तथा IFFCO के प्रमाणित कृषि रसायन, उचित मूल्य व सुरक्षा गाइड के साथ।
                </p>
              </div>

              {/* Emergency Tele-advice badge */}
              <div className="bg-surface-container-lowest p-space-md rounded-xl shadow-sm border border-outline-variant/30 flex items-center gap-space-md shrink-0">
                <div className="w-12 h-12 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[26px]">support_agent</span>
                </div>
                <div className="flex flex-col">
                  <span className="font-label-sm text-secondary font-bold">फसल डॉक्टर निशुल्क सलाह</span>
                  <span className="font-headline-md font-bold text-on-surface">1800-890-5421</span>
                  <span className="font-code-md text-xs text-on-surface-variant">व्हाट्सएप: 79836 36796</span>
                </div>
              </div>
            </div>

            {/* High-Contrast Search Module */}
            <div className="w-full bg-surface-container-lowest p-space-md rounded-2xl shadow-lg border border-outline-variant/40 flex flex-col gap-space-sm">
              <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-center gap-space-sm">
                <div className="flex-1 w-full flex items-center bg-surface-container-low px-space-md py-2 rounded-xl">
                  <span className="material-symbols-outlined text-primary text-[24px] mr-space-sm">pest_control</span>
                  <input
                    id="hero-search-input"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="w-full bg-transparent font-body-lg text-on-surface placeholder:text-outline outline-none"
                    placeholder="दवा, कीट का नाम, खाद या ब्रांड खोजें (उदा: कोराजन, तना छेदक, यूरिया, बायर...)"
                    type="text"
                  />
                </div>
                <button
                  type="submit"
                  id="hero-search-submit-btn"
                  className="w-full sm:w-auto h-12 px-space-xl bg-primary text-on-primary rounded-xl font-label-lg font-bold flex items-center justify-center gap-space-xs hover:bg-primary-container shadow transition-all shrink-0"
                >
                  <span className="material-symbols-outlined text-[20px]">search</span>
                  <span>दवा खोजें</span>
                </button>
              </form>

              {/* Quick Prompt Chips */}
              <div className="flex items-center gap-space-xs flex-wrap pt-space-xs">
                <span className="font-label-sm text-xs text-on-surface-variant flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px] text-secondary">trending_up</span>
                  लोकप्रिय खोजें:
                </span>
                {['धान का तना छेदक', 'Roundup', 'Coragen', 'Urea', 'Mancozeb'].map((term) => (
                  <button
                    key={term}
                    onClick={() => setPromptSearch(term)}
                    className="px-space-sm py-1 rounded-full bg-surface-container text-on-surface font-label-sm text-xs hover:bg-primary-fixed-dim hover:text-on-primary-fixed transition-colors"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>

            {/* Urgent Seasonal Alert Card */}
            <div className="w-full bg-error-container text-on-error-container p-space-md rounded-xl flex flex-col md:flex-row items-center justify-between gap-space-md shadow-sm border border-error/20">
              <div className="flex items-center gap-space-md">
                <div className="w-10 h-10 rounded-full bg-error text-on-error flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[22px]">warning</span>
                </div>
                <div>
                  <div className="font-headline-md text-base md:text-lg font-bold leading-tight">
                    वर्तमान फसल चेतावनी: धान व गन्ने में सुंडी, तना छेदक एवं झुलसा रोग का खतरा!
                  </div>
                  <p className="font-body-sm text-xs md:text-sm opacity-90 mt-1">
                    कृषि वैज्ञानिकों की संस्तुति: लक्षण दिखते ही कोराजन अथवा मैंकोज़ेब का उचित छिड़काव करें। दुकान पर ताज़ा लॉट उपलब्ध है।
                  </p>
                </div>
              </div>
              <Link
                href="/products?category=insecticide"
                className="px-space-lg py-2 bg-error text-on-error rounded-lg font-label-md text-xs font-bold shadow hover:opacity-95 transition-all shrink-0"
              >
                संस्तुत दवाएं देखें
              </Link>
            </div>
          </div>
        </section>

        {/* 8 Pillar Categories Grid */}
        <section className="w-full px-4 md:px-margin-desktop py-space-xl">
          <div className="max-w-7xl mx-auto flex flex-col gap-space-lg">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-xs">
              <div>
                <span className="font-label-sm text-secondary uppercase font-bold tracking-wider">
                  प्रमाणित कृषि उत्पाद संकलन
                </span>
                <h2 className="font-headline-xl text-2xl md:text-3xl text-on-surface font-bold">
                  श्रेणी अनुसार दवा, बीज व खाद चुनें
                </h2>
              </div>
              <div className="font-body-sm text-sm text-on-surface-variant">
                सीआईबी (CIB&amp;RC) मानक अनुसार टॉक्सिसिटी-लेबलिंग व फसलवार समाधान
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-gutter-desktop">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.id}`}
                  className="group bg-surface-container-lowest p-space-md rounded-xl border border-outline-variant/30 shadow-sm hover:shadow-md transition-all flex flex-col gap-space-sm hover:-translate-y-1"
                >
                  <div className="flex items-center justify-between">
                    <div className={`w-12 h-12 rounded-xl ${cat.bg} ${cat.text} flex items-center justify-center`}>
                      <span className="material-symbols-outlined text-[26px]">{cat.icon}</span>
                    </div>
                    <span className="font-code-md text-[11px] bg-surface-container text-on-surface-variant px-1.5 py-0.5 rounded">
                      {cat.count}
                    </span>
                  </div>
                  <div>
                    <div className="font-headline-md text-base font-bold text-on-surface group-hover:text-primary transition-colors">
                      {cat.hi}
                    </div>
                    <div className="font-label-sm text-xs text-on-surface-variant">{cat.en}</div>
                  </div>
                  <p className="font-body-sm text-xs text-on-surface-variant line-clamp-2">{cat.desc}</p>
                  <div className="pt-space-xs text-primary font-label-sm text-xs flex items-center gap-1 font-bold mt-auto">
                    <span>सूची देखें</span>
                    <span className="material-symbols-outlined text-[16px] group-hover:translate-x-1 transition-transform">
                      arrow_forward
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Products Live Grid */}
        <section id="featured-products" className="w-full bg-surface-container-low/50 px-4 md:px-margin-desktop py-space-xl border-y border-outline-variant/20">
          <div className="max-w-7xl mx-auto flex flex-col gap-space-lg">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-space-sm">
              <div>
                <span className="font-label-sm text-secondary uppercase font-bold tracking-wider">
                  ताज़ा स्टॉक • डिपो में उपलब्ध
                </span>
                <h2 className="font-headline-xl text-2xl md:text-3xl text-on-surface font-bold">
                  लोकप्रिय व अनुशंसित उत्पाद
                </h2>
              </div>
              <Link
                href="/products"
                className="text-primary hover:underline font-label-md font-bold flex items-center gap-1"
              >
                <span>सम्पूर्ण कैटलॉग देखें</span>
                <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-80 bg-surface-container-lowest rounded-xl p-4 animate-pulse" />
                ))}
              </div>
            ) : error ? (
              <div className="p-8 text-center bg-surface-container-lowest rounded-xl border border-error/30">
                <span className="material-symbols-outlined text-4xl text-error mb-2">cloud_off</span>
                <p className="font-headline-md font-bold text-on-surface">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="mt-4 px-4 py-2 bg-primary text-on-primary rounded-lg font-label-md"
                >
                  पुनः प्रयास करें
                </button>
              </div>
            ) : products.length === 0 ? (
              <div className="p-8 text-center bg-surface-container-lowest rounded-xl">
                <span className="material-symbols-outlined text-4xl text-outline mb-2">inventory_2</span>
                <p className="font-headline-md text-on-surface">वर्तमान में कोई उत्पाद उपलब्ध नहीं है।</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {products.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Client-Side Dosage Calculator Widget (Pure Agronomic Utility) */}
        <section className="w-full px-4 md:px-margin-desktop py-space-xl bg-surface">
          <div className="max-w-7xl mx-auto bg-surface-container-lowest rounded-2xl shadow-lg border border-outline-variant/30 p-6 md:p-space-lg flex flex-col lg:flex-row items-center justify-between gap-space-xl">
            <div className="flex flex-col gap-space-sm max-w-xl">
              <div className="inline-flex items-center gap-space-xs bg-primary-fixed text-on-primary-fixed-variant px-space-sm py-space-xs rounded-full font-label-sm text-xs font-bold w-fit">
                <span className="material-symbols-outlined text-[16px]">calculate</span>
                सटीक दवा कैलकुलेटर • फिजूलखर्ची से मुक्ति
              </div>
              <h2 className="font-headline-xl text-2xl md:text-3xl text-on-surface font-bold">
                दवा व खाद मात्रा गणक • खेत का रकबा और कीट अनुसार माप
              </h2>
              <p className="font-body-md text-on-surface-variant">
                अति-छिड़काव और गलत दवाओं के नुकसान से बचें। अपनी फसल और जमीन का रकबा चुनिए, सही माप के अनुसार स्प्रे करें।
              </p>

              <div className="grid grid-cols-2 gap-space-sm pt-space-xs">
                <div className="flex items-center gap-space-xs font-label-md text-xs text-on-surface">
                  <span className="material-symbols-outlined text-primary text-[18px]">check_circle</span>
                  <span>दवा बर्बादी से बचत</span>
                </div>
                <div className="flex items-center gap-space-xs font-label-md text-xs text-on-surface">
                  <span className="material-symbols-outlined text-primary text-[18px]">check_circle</span>
                  <span>टंकी अनुसार (15L) घोल</span>
                </div>
                <div className="flex items-center gap-space-xs font-label-md text-xs text-on-surface">
                  <span className="material-symbols-outlined text-primary text-[18px]">check_circle</span>
                  <span>सुरक्षा व कटाई अंतराल</span>
                </div>
                <div className="flex items-center gap-space-xs font-label-md text-xs text-on-surface">
                  <span className="material-symbols-outlined text-primary text-[18px]">check_circle</span>
                  <span>सीधा डिपो स्टॉक से लिंक</span>
                </div>
              </div>
            </div>

            {/* Dosage Interactive Box */}
            <div className="w-full lg:w-[480px] bg-surface-container-low p-space-lg rounded-2xl border border-outline-variant/30 flex flex-col gap-space-md">
              <div className="flex items-center justify-between">
                <span className="font-headline-md text-lg font-bold text-on-surface">दवा डोज कैलकुलेटर</span>
                <span className="material-symbols-outlined text-primary">biotech</span>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label-md text-xs text-on-surface font-bold">1. अपनी मुख्य फसल चुनें:</label>
                <select
                  value={calcCrop}
                  onChange={(e) => setCalcCrop(e.target.value)}
                  className="h-11 px-3 bg-surface-container-lowest rounded-lg font-body-sm text-sm text-on-surface outline-none border border-outline-variant/30"
                >
                  <option value="paddy">धान (Paddy / Rice)</option>
                  <option value="sugarcane">गन्ना (Sugarcane)</option>
                  <option value="wheat">गेहूं (Wheat)</option>
                  <option value="mustard">सरसों (Mustard)</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-label-md text-xs text-on-surface font-bold">2. मुख्य समस्या या कीट:</label>
                <select
                  value={calcPest}
                  onChange={(e) => setCalcPest(e.target.value)}
                  className="h-11 px-3 bg-surface-container-lowest rounded-lg font-body-sm text-sm text-on-surface outline-none border border-outline-variant/30"
                >
                  <option value="borer">तना छेदक व पत्ता लपेट (Stem Borer)</option>
                  <option value="blight">झुलसा व ब्लास्ट रोग (Blight / Blast)</option>
                  <option value="hopper">भूरा माहू व फुदका (BPH)</option>
                  <option value="weeds">खरपतवार (Weeds)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-space-sm">
                <div className="flex flex-col gap-1">
                  <label className="font-label-md text-xs text-on-surface font-bold">रकबा (Area):</label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.5"
                    value={calcAcres}
                    onChange={(e) => setCalcAcres(parseFloat(e.target.value) || 1)}
                    className="h-11 px-3 bg-surface-container-lowest rounded-lg font-body-sm text-sm text-on-surface outline-none border border-outline-variant/30"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="font-label-md text-xs text-on-surface font-bold">इकाई (Unit):</label>
                  <select
                    value={calcUnit}
                    onChange={(e) => setCalcUnit(e.target.value)}
                    className="h-11 px-3 bg-surface-container-lowest rounded-lg font-body-sm text-sm text-on-surface outline-none border border-outline-variant/30"
                  >
                    <option value="acre">एकड़ (Acre)</option>
                    <option value="bigha">कच्चा बीघा (Bigha)</option>
                    <option value="hectare">हेक्टेयर (Hectare)</option>
                  </select>
                </div>
              </div>

              {/* Output Box */}
              <div className="bg-surface-container-lowest p-space-md rounded-xl flex flex-col gap-1 border border-outline-variant/20 shadow-sm">
                <div className="flex items-center justify-between text-xs font-label-md">
                  <span className="text-on-surface-variant">संस्तुत दवा:</span>
                  <span className="text-primary font-bold">{calcResult.chemical}</span>
                </div>
                <div className="flex items-center justify-between text-xs font-label-md">
                  <span className="text-on-surface-variant">कुल आवश्यक मात्रा:</span>
                  <span className="font-headline-md text-base font-bold text-primary font-price-hero">
                    {calcResult.dose}
                  </span>
                </div>
                <div className="text-on-surface-variant text-[11px] pt-1 border-t border-surface-container mt-1">
                  {calcResult.tanks}
                </div>
              </div>

              <button
                type="button"
                onClick={handleCalculateDose}
                className="h-11 w-full bg-primary text-on-primary hover:bg-primary-container rounded-lg font-label-md font-bold flex items-center justify-center gap-1.5 shadow transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">calculate</span>
                <span>पुनः गणना करें</span>
              </button>
            </div>
          </div>
        </section>

        {/* Authorized Brands Showcase */}
        <section className="w-full bg-surface-container-low px-4 md:px-margin-desktop py-space-xl border-t border-outline-variant/20">
          <div className="max-w-7xl mx-auto flex flex-col gap-space-md">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-1">
              <div>
                <span className="font-label-sm text-secondary font-bold uppercase">कंपनी अधिकृत वितरक</span>
                <h2 className="font-headline-lg text-xl md:text-2xl font-bold text-on-surface">
                  देश-विदेश के शीर्ष कृषि ब्रांड्स का प्राधिकृत स्टॉक
                </h2>
              </div>
              <span className="font-code-md text-xs text-on-surface-variant">100% ओरिजिनल बारकोड व बैच प्रमाणन</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-space-sm pt-space-sm">
              {[
                { name: 'FMC', sub: 'USA', color: 'text-red-600' },
                { name: 'BAYER', sub: 'Germany', color: 'text-blue-700' },
                { name: 'UPL', sub: 'OpenAg', color: 'text-orange-600' },
                { name: 'IFFCO', sub: 'सहकारिता', color: 'text-green-700' },
                { name: 'RALLIS', sub: 'A Tata Enterprise', color: 'text-emerald-700' },
                { name: 'DHANUKA', sub: 'Agritech', color: 'text-red-700' },
                { name: 'SYNGENTA', sub: 'Switzerland', color: 'text-blue-800' },
                { name: 'PI IND.', sub: 'Agro Science', color: 'text-sky-700' },
              ].map((brand) => (
                <div
                  key={brand.name}
                  className="bg-surface-container-lowest p-space-md rounded-xl flex flex-col items-center justify-center text-center shadow-sm border border-outline-variant/30"
                >
                  <span className={`font-headline-md text-base font-bold ${brand.color} tracking-wider`}>
                    {brand.name}
                  </span>
                  <span className="font-label-sm text-[10px] text-on-surface-variant mt-0.5">{brand.sub}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
