'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { usersApi, UpdateProfileDto } from '@/lib/api/users';
import { UserProfile } from '@/lib/api/types';

export default function ProfilePage() {
  const { user, isAuthenticated, logout, openLoginModal } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isEditingAddress, setIsEditingAddress] = useState(false);

  // Form states
  const [formData, setFormData] = useState<UpdateProfileDto>({
    name: '',
    address: '',
    pincode: '',
    district: '',
    region: 'उत्तर प्रदेश (UP)',
  });

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      setError(null);
      const data = await usersApi.getProfile();
      setProfile(data);
      setFormData({
        name: data.name || '',
        address: data.address || '',
        pincode: data.pincode || '',
        district: data.district || '',
        region: data.region || 'उत्तर प्रदेश (UP)',
      });
    } catch (err: unknown) {
      console.error('Failed to fetch profile:', err);
      const msg = err instanceof Error ? err.message : 'प्रोफ़ाइल लोड करने में त्रुटि';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchProfile();
    } else {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      alert('कृपया अपना नाम दर्ज करें (Please enter your name)');
      return;
    }
    if (formData.pincode && !/^[1-9][0-9]{5}$/.test(formData.pincode)) {
      alert('कृपया वैध 6-अंकीय पिन कोड दर्ज करें (Please enter valid 6-digit PIN code)');
      return;
    }

    setIsSaving(true);
    setError(null);
    try {
      const updated = await usersApi.updateProfile({
        name: formData.name.trim(),
        address: formData.address?.trim() || undefined,
        pincode: formData.pincode?.trim() || undefined,
        district: formData.district?.trim() || undefined,
        region: formData.region?.trim() || undefined,
      });
      setProfile(updated);
      setSaveSuccess(true);
      setIsEditingAddress(false);
      setTimeout(() => setSaveSuccess(false), 4000);
    } catch (err: unknown) {
      console.error('Failed to update profile:', err);
      const msg = err instanceof Error ? err.message : 'प्रोफ़ाइल अपडेट असफल';
      setError(msg);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <main className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="bg-white border border-stone-200 rounded-3xl p-8 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-primary flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-3xl">person</span>
          </div>
          <h1 className="text-2xl font-bold text-stone-900 mb-2">किसान प्रोफ़ाइल (Farmer Profile)</h1>
          <p className="text-sm text-stone-600 mb-6">
            अपना खाता विवरण, पता व ऑर्डर इतिहास प्रबंधित करने हेतु कृपया लॉगिन करें।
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

  const memberSince = profile?.createdAt
    ? new Date(profile.createdAt).getFullYear()
    : '2024';

  return (
    <main className="w-full bg-surface pb-16 mobile-nav-clearance">
      {/* Top Banner Accent */}
      <div className="w-full bg-primary h-1" />

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {/* Breadcrumb & Utility */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
            <Link href="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-[16px]">home</span>
              होम (Home)
            </Link>
            <span>/</span>
            <span className="text-stone-900 font-bold">किसान प्रोफ़ाइल (Farmer Profile)</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-primary text-xs font-bold font-mono">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              सत्यापित किसान खाता (Verified KCC)
            </span>
            <button
              onClick={() => logout()}
              className="flex items-center gap-1 text-xs font-bold text-red-700 hover:text-red-800 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1 rounded-lg transition-colors"
            >
              <span className="material-symbols-outlined text-[16px]">logout</span>
              खाते से बाहर जाएं (Logout)
            </button>
          </div>
        </div>

        {/* Feedback message */}
        {saveSuccess && (
          <div className="mb-6 bg-emerald-50 border border-emerald-200 text-emerald-900 p-4 rounded-xl flex items-center gap-3">
            <span className="material-symbols-outlined text-emerald-700 text-2xl">check_circle</span>
            <span className="text-sm font-bold">प्रोफ़ाइल सफलतापूर्वक अपडेट हो गई है! (Profile updated successfully)</span>
          </div>
        )}

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-900 p-4 rounded-xl flex items-center gap-3">
            <span className="material-symbols-outlined text-red-600 text-2xl">error</span>
            <span className="text-sm font-semibold">{error}</span>
          </div>
        )}

        {/* Main Bento Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Identity & Land Details (5 cols) */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Identity Card */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs relative overflow-hidden">
              <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-primary/10 pointer-events-none blur-2xl" />

              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-primary text-white flex items-center justify-center font-bold text-2xl shadow-xs shrink-0">
                  {profile?.name ? profile.name.slice(0, 1).toUpperCase() : 'कि'}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] font-mono text-primary font-bold">
                    सदस्यता: {memberSince} से (Member since {memberSince})
                  </span>
                  <h1 className="text-xl font-extrabold text-stone-900 truncate">
                    {profile?.name || 'सम्मानित किसान'}
                  </h1>
                  <span className="text-xs font-mono font-bold text-secondary mt-0.5">
                    किसान आईडी: #BKM-{user?.id?.slice(0, 6).toUpperCase() || 'NEW'}
                  </span>
                </div>
              </div>

              {/* Verification Badges */}
              <div className="grid grid-cols-2 gap-3 mt-6">
                <div className="bg-stone-50 border border-stone-100 p-3 rounded-xl">
                  <span className="text-[10px] text-stone-500 font-semibold flex items-center gap-1">
                    <span className="material-symbols-outlined text-primary text-[14px]">phone_iphone</span>
                    मोबाइल नंबर
                  </span>
                  <span className="font-mono text-xs font-bold text-stone-900 block mt-0.5">
                    {profile?.phoneNumber || user?.phoneNumber || '+91 ---------'}
                  </span>
                  <span className="text-[10px] text-emerald-700 font-bold">OTP Verified</span>
                </div>

                <div className="bg-stone-50 border border-stone-100 p-3 rounded-xl">
                  <span className="text-[10px] text-stone-500 font-semibold flex items-center gap-1">
                    <span className="material-symbols-outlined text-secondary text-[14px]">credit_card</span>
                    KCC खाता
                  </span>
                  <span className="font-mono text-xs font-bold text-stone-900 block mt-0.5">
                    KCC-लिंक मान्य
                  </span>
                  <span className="text-[10px] text-secondary font-bold">सब्सिडी योग्य</span>
                </div>
              </div>

              {/* Primary Depot */}
              <div className="mt-4 bg-stone-50 border border-stone-100 p-3 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="material-symbols-outlined text-primary text-xl">store</span>
                  <div>
                    <span className="text-[10px] text-stone-500 block">पंजीकृत डिपो केंद्र</span>
                    <span className="text-xs font-bold text-stone-900">माँ भगवती किसान सेवा केंद्र</span>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold text-primary bg-white px-2 py-0.5 rounded border border-stone-200">
                  मंडी रोड शाखा
                </span>
              </div>
            </div>

            {/* Crop & Landholding Showcase */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-xl">agriculture</span>
                  <h3 className="text-sm font-bold text-stone-900">मुख्य कृषि फसलें (Crops)</h3>
                </div>
                <span className="text-[11px] font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">
                  रबी / खरीफ चक्र
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                  <span className="material-symbols-outlined text-emerald-700 text-xl block mb-1">grass</span>
                  <span className="text-xs font-bold text-stone-900 block">धान (Paddy)</span>
                  <span className="text-[10px] text-stone-500">खरीफ फसल</span>
                </div>
                <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                  <span className="material-symbols-outlined text-amber-700 text-xl block mb-1">nature</span>
                  <span className="text-xs font-bold text-stone-900 block">गेहूं (Wheat)</span>
                  <span className="text-[10px] text-stone-500">रबी प्रमुख</span>
                </div>
                <div className="p-3 bg-stone-50 rounded-xl border border-stone-100">
                  <span className="material-symbols-outlined text-blue-700 text-xl block mb-1">spa</span>
                  <span className="text-xs font-bold text-stone-900 block">गन्ना (Sugarcane)</span>
                  <span className="text-[10px] text-stone-500">नगदी फसल</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Address Form & Hubs (7 cols) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Address Management Card */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs">
              <div className="flex items-center justify-between pb-3 border-b border-stone-100 mb-4">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-primary text-xl">location_on</span>
                  <h2 className="text-base font-bold text-stone-900">
                    गाँव एवं डिलीवरी पता (Village & Delivery Address)
                  </h2>
                </div>
                {!isEditingAddress && (
                  <button
                    onClick={() => setIsEditingAddress(true)}
                    className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[14px]">edit</span>
                    पता बदलें (Edit)
                  </button>
                )}
              </div>

              {isEditingAddress ? (
                <form onSubmit={handleSaveProfile} className="flex flex-col gap-4">
                  <div>
                    <label className="text-xs font-bold text-stone-700 block mb-1">
                      किसान का पूरा नाम (Full Name) *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name || ''}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="उदा. रामेश्वर प्रसाद यादव"
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 outline-none focus:border-primary focus:bg-white transition-all"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-stone-700 block mb-1">
                      गाँव / मोहल्ला व डाकघर (Village / Locality / Landmark)
                    </label>
                    <textarea
                      rows={2}
                      value={formData.address || ''}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="उदा. ग्राम रामपुर, पोस्ट: टिकैतनगर, प्राथमिक विद्यालय के पास"
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2 text-xs text-stone-900 outline-none focus:border-primary focus:bg-white transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs font-bold text-stone-700 block mb-1">
                        पिन कोड (Pincode)
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        value={formData.pincode || ''}
                        onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                        placeholder="उदा. 225126"
                        className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs font-mono text-stone-900 outline-none focus:border-primary focus:bg-white transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-stone-700 block mb-1">
                        जिला (District)
                      </label>
                      <input
                        type="text"
                        value={formData.district || ''}
                        onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                        placeholder="उदा. बाराबंकी"
                        className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 outline-none focus:border-primary focus:bg-white transition-all"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-stone-700 block mb-1">
                        राज्य (State / Region)
                      </label>
                      <input
                        type="text"
                        value={formData.region || ''}
                        onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                        placeholder="उत्तर प्रदेश"
                        className="w-full bg-stone-50 border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs text-stone-900 outline-none focus:border-primary focus:bg-white transition-all"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="bg-primary text-white text-xs font-bold px-5 py-2.5 rounded-xl hover:bg-primary-container transition-colors disabled:opacity-50"
                    >
                      {isSaving ? 'सुरक्षित हो रहा है...' : 'सुरक्षित करें (Save Changes)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingAddress(false)}
                      className="bg-stone-100 text-stone-700 text-xs font-bold px-4 py-2.5 rounded-xl hover:bg-stone-200 transition-colors"
                    >
                      रद्द करें (Cancel)
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-col gap-2.5 text-xs text-stone-800">
                  <div className="flex items-start gap-2">
                    <span className="text-stone-500 w-24 shrink-0">किसान नाम:</span>
                    <span className="font-bold text-stone-900">{profile?.name || 'नाम दर्ज नहीं है'}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-stone-500 w-24 shrink-0">गाँव व पता:</span>
                    <span>{profile?.address || 'पता अभी दर्ज नहीं किया गया है'}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-stone-500 w-24 shrink-0">पिन कोड:</span>
                    <span className="font-mono font-bold text-primary">{profile?.pincode || '----'}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-stone-500 w-24 shrink-0">जिला व राज्य:</span>
                    <span>
                      {profile?.district || 'बाराबंकी'}, {profile?.region || 'उत्तर प्रदेश'}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Bento Quick Navigation Hubs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link
                href="/orders"
                className="group bg-white rounded-2xl border border-stone-200 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-xl">inventory_2</span>
                  </div>
                  <span className="material-symbols-outlined text-stone-400 group-hover:text-primary group-hover:translate-x-1 transition-all text-lg">
                    arrow_forward
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-stone-900 group-hover:text-primary transition-colors">
                    मेरे पुराने ऑर्डर (Order History)
                  </h4>
                  <p className="text-xs text-stone-500 mt-1">
                    पूर्व रसीदें, डिलीवरी ट्रैकिंग एवं बिल देखें।
                  </p>
                </div>
              </Link>

              <Link
                href="/products"
                className="group bg-white rounded-2xl border border-stone-200 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-secondary flex items-center justify-center group-hover:bg-secondary group-hover:text-white transition-colors">
                    <span className="material-symbols-outlined text-xl">shopping_cart</span>
                  </div>
                  <span className="material-symbols-outlined text-stone-400 group-hover:text-secondary group-hover:translate-x-1 transition-all text-lg">
                    arrow_forward
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-stone-900 group-hover:text-secondary transition-colors">
                    कृषि उत्पाद खरीदें (Storefront)
                  </h4>
                  <p className="text-xs text-stone-500 mt-1">
                    FMC, Bayer, UPL के प्रमाणित कीटनाशक व उर्वरक।
                  </p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
