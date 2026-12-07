"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  MapPin,
  ShieldCheck,
  Clock,
  Flame,
  Utensils,
  Calendar,
  PauseCircle,
  PlayCircle,
  AlertTriangle,
  CheckCircle2,
  Star,
  User,
  LogOut,
  Plus,
  Sparkles,
  MessageCircle,
  Instagram,
  Award,
  ChevronRight,
  Map as MapIcon,
  Home,
  BookOpen,
  FileCheck2,
  X,
} from "lucide-react";
import { supabase, isSupabaseReady } from "../lib/supabase";
import {
  DEFAULT_PACKAGES,
  DEFAULT_WEEKLY_MENUS,
  DEFAULT_REVIEWS,
  KOS_ZONES,
  KITCHEN_TRANSPARENCY,
} from "../lib/seedData";
import InteractiveMap from "../components/InteractiveMap";

export default function KosBiteSyariahApp() {
  // Navigation Tab: 'cari' | 'peta' | 'langganan' | 'dapur' | 'profil'
  const [activeTab, setActiveTab] = useState("cari");

  // User Auth State (Supports Email, Phone, or Username)
  const [currentUser, setCurrentUser] = useState(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState("login"); // 'login' | 'register'
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [regForm, setRegForm] = useState({
    full_name: "",
    username: "",
    auth_email: "",
    phone: "",
    campus_faculty: "FBE UII Yogyakarta",
    kos_name: "Kos Putri Seturan Raya",
    kos_address: "Jl. Seturan Raya, Condongcatur, Sleman",
  });
  const [authMessage, setAuthMessage] = useState("");

  // Data States
  const [packages, setPackages] = useState(DEFAULT_PACKAGES);
  const [weeklyMenus, setWeeklyMenus] = useState(DEFAULT_WEEKLY_MENUS);
  const [reviews, setReviews] = useState(DEFAULT_REVIEWS);
  const [orders, setOrders] = useState([]);

  // Filters & UI Controls
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [selectedDay, setSelectedDay] = useState("Senin");
  const [selectedZone, setSelectedZone] = useState(KOS_ZONES[0]);

  // Checkout & Digital Akad Modal
  const [checkoutPkg, setCheckoutPkg] = useState(null);
  const [addonRinjani, setAddonRinjani] = useState(false);
  const [deliverySlot, setDeliverySlot] = useState("11.30 WIB (Makan Siang)");
  const [orderSuccessToast, setOrderSuccessToast] = useState("");

  // Review Form
  const [newReviewComment, setNewReviewComment] = useState("");
  const [newReviewKos, setNewReviewKos] = useState("Kos Seturan Raya");

  // Countdown timer simulation for PO cutoff
  const [countdown, setCountdown] = useState({ hours: 1, minutes: 42, seconds: 19 });

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 2, minutes: 30, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Load initial user from localStorage & fetch data from Supabase if connected
  useEffect(() => {
    const savedUser = localStorage.getItem("kosbite_user");
    if (savedUser) {
      try {
        setCurrentUser(JSON.parse(savedUser));
      } catch (e) {}
    }

    const savedOrders = localStorage.getItem("kosbite_orders");
    if (savedOrders) {
      try {
        setOrders(JSON.parse(savedOrders));
      } catch (e) {}
    }

    async function loadSupabaseData() {
      if (!isSupabaseReady || !supabase) return;
      try {
        const [pkgRes, menuRes, revRes, ordRes] = await Promise.all([
          supabase.from("packages").select("*").order("id", { ascending: true }),
          supabase.from("weekly_menus").select("*").order("id", { ascending: true }),
          supabase.from("reviews").select("*").order("id", { ascending: false }),
          supabase.from("orders").select("*").order("created_at", { ascending: false }),
        ]);

        if (pkgRes.data && pkgRes.data.length > 0) {
          setPackages(
            pkgRes.data.map((p, idx) => ({
              ...p,
              tags: DEFAULT_PACKAGES[idx]?.tags || ["Halal MUI", "Gratis Ongkir"],
            }))
          );
        }
        if (menuRes.data && menuRes.data.length > 0) setWeeklyMenus(menuRes.data);
        if (revRes.data && revRes.data.length > 0) setReviews(revRes.data);
        if (ordRes.data && ordRes.data.length > 0) setOrders(ordRes.data);
      } catch (err) {
        console.error("Supabase sync fallback active:", err);
      }
    }

    loadSupabaseData();
  }, []);

  // Instant Demo Login (1-Click for UAS Presentation)
  const handleDemoLogin = () => {
    const demoProfile = {
      full_name: "Salwa Hidayatus Sholikhah",
      username: "salwa_uii",
      auth_email: "lina3alin@gmail.com",
      phone: "081234567890",
      campus_faculty: "Manajemen - FBE UII Yogyakarta",
      kos_name: "Kos Putri Seturan Baru",
      kos_address: "Jl. Seturan Raya No. 14, Condongcatur, Sleman",
      bite_poin: 250,
    };
    setCurrentUser(demoProfile);
    localStorage.setItem("kosbite_user", JSON.stringify(demoProfile));
    setShowAuthModal(false);
    setOrderSuccessToast("Berhasil masuk sebagai Salwa (Mahasiswa FBE UII)!");
    setTimeout(() => setOrderSuccessToast(""), 3500);
  };

  // Multi-Identifier Login (Email / Phone / Username)
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const idClean = loginIdentifier.trim().toLowerCase();
    if (!idClean) {
      setAuthMessage("Masukkan Email, Nomor HP, atau Username terlebih dahulu.");
      return;
    }

    if (isSupabaseReady && supabase) {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .or(`auth_email.ilike.${idClean},username.ilike.${idClean},phone.eq.${idClean}`)
        .limit(1);

      if (data && data.length > 0) {
        setCurrentUser(data[0]);
        localStorage.setItem("kosbite_user", JSON.stringify(data[0]));
        setShowAuthModal(false);
        setAuthMessage("");
        return;
      }
    }

    // Fallback instant account creation if not found in DB during demo
    const quickUser = {
      full_name: idClean.includes("@") ? idClean.split("@")[0] : idClean,
      username: idClean.replace(/[^a-z0-9_]/g, "") || "mahasiswa_kos",
      auth_email: idClean.includes("@") ? idClean : `${idClean}@student.uii.ac.id`,
      phone: /^[0-9+]+$/.test(idClean) ? idClean : "081299887766",
      campus_faculty: "FBE UII Yogyakarta",
      kos_name: "Kos Mahasiswa Seturan",
      kos_address: "Jl. Seturan Raya, Condongcatur, Sleman",
      bite_poin: 150,
    };
    setCurrentUser(quickUser);
    localStorage.setItem("kosbite_user", JSON.stringify(quickUser));
    setShowAuthModal(false);
    setAuthMessage("");
  };

  // Register New Student Profile
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!regForm.full_name || !regForm.username || !regForm.auth_email || !regForm.phone) {
      setAuthMessage("Lengkapi Nama, Username, Email, dan Nomor HP.");
      return;
    }

    const newProfile = {
      ...regForm,
      username: regForm.username.trim().toLowerCase(),
      auth_email: regForm.auth_email.trim().toLowerCase(),
      bite_poin: 150,
    };

    if (isSupabaseReady && supabase) {
      await supabase.from("profiles").insert([newProfile]);
    }

    setCurrentUser(newProfile);
    localStorage.setItem("kosbite_user", JSON.stringify(newProfile));
    setShowAuthModal(false);
    setAuthMessage("");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("kosbite_user");
    setActiveTab("cari");
  };

  // Confirm Order + Digital Akad Salam
  const handleConfirmOrder = async () => {
    if (!checkoutPkg) return;
    if (!currentUser) {
      setCheckoutPkg(null);
      setShowAuthModal(true);
      return;
    }

    const finalPrice =
      checkoutPkg.price + (addonRinjani ? 3000 : 0) + (selectedZone?.ongkir || 0);

    const newOrder = {
      id: `ORD-${Date.now()}`,
      user_username: currentUser.username,
      customer_name: currentUser.full_name,
      customer_phone: currentUser.phone,
      kos_location: `${currentUser.kos_name} (${selectedZone.name})`,
      package_name: checkoutPkg.name,
      addon_rinjani: addonRinjani,
      delivery_slot: deliverySlot,
      total_price: finalPrice,
      akad_status: "Akad Salam Disepakati (Bebas Gharar)",
      order_status: "Aktif - Dijadwalkan Antar Hangat",
      is_paused: false,
      pause_date: null,
      warranty_claimed: false,
      created_at: new Date().toISOString(),
    };

    if (isSupabaseReady && supabase) {
      const { id, ...dbPayload } = newOrder;
      const { data } = await supabase.from("orders").insert([dbPayload]).select();
      if (data && data.length > 0) {
        newOrder.id = data[0].id;
      }
    }

    const updatedOrders = [newOrder, ...orders];
    setOrders(updatedOrders);
    localStorage.setItem("kosbite_orders", JSON.stringify(updatedOrders));

    // Add +25 BitePoin
    const updatedUser = {
      ...currentUser,
      bite_poin: (currentUser.bite_poin || 150) + 25,
    };
    setCurrentUser(updatedUser);
    localStorage.setItem("kosbite_user", JSON.stringify(updatedUser));

    setCheckoutPkg(null);
    setAddonRinjani(false);
    setActiveTab("langganan");
    setOrderSuccessToast(
      "Akad Salam disepakati! Pesanan dijadwalkan & +25 BitePoin ditambahkan."
    );
    setTimeout(() => setOrderSuccessToast(""), 4000);
  };

  // Toggle Pause H-1 Feature
  const handleTogglePause = async (orderId) => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toLocaleDateString("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "short",
    });

    const updated = orders.map((o) => {
      if (o.id === orderId) {
        const nextPause = !o.is_paused;
        return {
          ...o,
          is_paused: nextPause,
          pause_date: nextPause ? tomorrowStr : null,
          order_status: nextPause
            ? `Dijeda (Pause H-1: ${tomorrowStr}) — Kuota Aman`
            : "Aktif - Dijadwalkan Antar Hangat",
        };
      }
      return o;
    });

    setOrders(updated);
    localStorage.setItem("kosbite_orders", JSON.stringify(updated));

    const target = updated.find((o) => o.id === orderId);
    if (isSupabaseReady && supabase && target && !String(orderId).startsWith("ORD-")) {
      await supabase
        .from("orders")
        .update({
          is_paused: target.is_paused,
          pause_date: target.pause_date,
          order_status: target.order_status,
        })
        .eq("id", orderId);
    }
  };

  // Claim Garansi Amanah (100% Refund / Replacement)
  const handleClaimWarranty = async (orderId) => {
    const updated = orders.map((o) =>
      o.id === orderId
        ? {
            ...o,
            warranty_claimed: true,
            order_status: "Klaim Garansi Amanah Diproses (Ganti Porsi / Refund 100%)",
          }
        : o
    );
    setOrders(updated);
    localStorage.setItem("kosbite_orders", JSON.stringify(updated));

    if (isSupabaseReady && supabase && !String(orderId).startsWith("ORD-")) {
      await supabase
        .from("orders")
        .update({
          warranty_claimed: true,
          order_status: "Klaim Garansi Amanah Diproses (Ganti Porsi / Refund 100%)",
        })
        .eq("id", orderId);
    }
  };

  // Submit Student Review
  const handleAddReview = async (e) => {
    e.preventDefault();
    if (!newReviewComment.trim()) return;

    const revObj = {
      id: Date.now(),
      student_name: currentUser ? currentUser.full_name : "Mahasiswa Kos Seturan",
      kos_area: newReviewKos,
      rating: 5.0,
      comment: newReviewComment.trim(),
    };

    if (isSupabaseReady && supabase) {
      await supabase.from("reviews").insert([
        {
          student_name: revObj.student_name,
          kos_area: revObj.kos_area,
          rating: 5.0,
          comment: revObj.comment,
        },
      ]);
    }

    setReviews([revObj, ...reviews]);
    setNewReviewComment("");
  };

  // Filtered Packages
  const filteredPackages = packages.filter((pkg) => {
    const matchesCat =
      selectedCategory === "Semua" || pkg.category === selectedCategory;
    const matchesSearch =
      pkg.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pkg.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const activeDayMenu =
    weeklyMenus.find((m) => m.day_name === selectedDay) || weeklyMenus[0];

  return (
    <div className="max-w-md mx-auto min-h-screen bg-slate-50 shadow-xl relative flex flex-col">
      {/* Global Success Toast */}
      {orderSuccessToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-sm bg-emerald-800 text-white text-xs font-medium px-4 py-3 rounded-2xl shadow-lg flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
          <span>{orderSuccessToast}</span>
        </div>
      )}

      {/* Top Brand Header (Mamikos-Inspired Clean White + Emerald) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-100 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-extrabold text-sm shadow-sm">
            KB
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base text-emerald-700 tracking-tight">
                kosbite
              </span>
              <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded">
                SYARIAH
              </span>
            </div>
            <p className="text-[10px] text-slate-400 leading-none">
              Katering Halal • Seturan & FBE UII
            </p>
          </div>
        </div>

        {currentUser ? (
          <button
            onClick={() => setActiveTab("profil")}
            className="flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-full transition"
          >
            <div className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center">
              {currentUser.full_name.charAt(0).toUpperCase()}
            </div>
            <span className="text-xs font-bold text-emerald-900 max-w-[90px] truncate">
              {currentUser.full_name.split(" ")[0]}
            </span>
          </button>
        ) : (
          <button
            onClick={() => setShowAuthModal(true)}
            className="text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-full shadow-sm transition"
          >
            Masuk / Daftar
          </button>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 px-4 pt-3 pb-24">
        {/* ==================== TAB 1: CARI (HOME) ==================== */}
        {activeTab === "cari" && (
          <div className="space-y-4">
            {/* Hero Title & Search Bar (Mamikos Style) */}
            <div>
              <h1 className="text-lg font-extrabold text-slate-900">
                #EnaknyaNgekos Tanpa Telat Makan
              </h1>
              <p className="text-xs text-slate-500">
                Halal, Hangat, dan Jujur Porsinya • Mulai Rp15.000 Gratis Ongkir
              </p>

              {/* Location Selector Pill */}
              <button
                onClick={() => setActiveTab("peta")}
                className="mt-2.5 w-full flex items-center justify-between bg-emerald-50/80 border border-emerald-200 px-3 py-2 rounded-xl text-left"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <MapPin className="w-4 h-4 text-emerald-600 shrink-0" />
                  <div className="truncate">
                    <p className="text-[10px] text-emerald-700 font-semibold">
                      Titik Antar Kos Aktif ({selectedZone.ongkir === 0 ? "Gratis Ongkir Rp0" : "Via Kurir"})
                    </p>
                    <p className="text-xs font-bold text-slate-800 truncate">
                      {selectedZone.name}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-bold text-emerald-700 shrink-0 flex items-center">
                  Ubah <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </button>

              {/* Search Input */}
              <div className="mt-2.5 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari paket hemat, mingguan, atau lauk..."
                  className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-emerald-500 shadow-sm"
                />
              </div>
            </div>

            {/* Promo / PO Cutoff Banner (Mamikos Promo Ngebut Style) */}
            <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 rounded-2xl p-4 text-white shadow-md relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div>
                  <span className="inline-block bg-amber-400 text-slate-900 text-[10px] font-extrabold px-2 py-0.5 rounded uppercase">
                    PO Terjadwal • Anti Telat
                  </span>
                  <h2 className="text-base font-extrabold mt-1">
                    Gratis Ongkir Area Seturan & UII
                  </h2>
                  <p className="text-[11px] text-emerald-100 mt-0.5">
                    Batas PO Siang 09.00 WIB • Malam 15.00 WIB
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-emerald-100 mb-1">Tutup PO dalam</p>
                  <div className="flex items-center gap-1 font-mono text-xs font-bold">
                    <span className="bg-rose-500 px-1.5 py-1 rounded">
                      {String(countdown.hours).padStart(2, "0")}
                    </span>
                    <span>:</span>
                    <span className="bg-rose-500 px-1.5 py-1 rounded">
                      {String(countdown.minutes).padStart(2, "0")}
                    </span>
                    <span>:</span>
                    <span className="bg-rose-500 px-1.5 py-1 rounded">
                      {String(countdown.seconds).padStart(2, "0")}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
              {["Semua", "Harian", "Full Day", "Mingguan"].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
                    selectedCategory === cat
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Package Cards List (Mamikos Grid/Card Style) */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">
                  Pilihan Paket Katering Syariah
                </h3>
                <span className="text-[11px] text-emerald-700 font-semibold">
                  {filteredPackages.length} paket tersedia
                </span>
              </div>

              {filteredPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm hover:border-emerald-200 transition space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md">
                        {pkg.category}
                      </span>
                      <span className="text-[10px] font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-md">
                        Sisa {pkg.quota_left} Kuota
                      </span>
                    </div>
                    <span className="text-[10px] font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md">
                      {pkg.badge}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-extrabold text-slate-900 text-sm">
                      {pkg.name}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      {pkg.description}
                    </p>
                  </div>

                  {/* Attribute Pills */}
                  <div className="flex flex-wrap gap-1.5">
                    {(pkg.tags || []).map((tag, i) => (
                      <span
                        key={i}
                        className="text-[10px] text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md font-medium"
                      >
                        • {tag}
                      </span>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      {pkg.original_price && (
                        <p className="text-[10px] text-slate-400 line-through">
                          Rp{pkg.original_price.toLocaleString("id-ID")}
                        </p>
                      )}
                      <p className="text-base font-extrabold text-emerald-700">
                        Rp{pkg.price.toLocaleString("id-ID")}
                        <span className="text-[10px] font-normal text-slate-500">
                          {pkg.category === "Mingguan" ? " /minggu" : " /paket"}
                        </span>
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setCheckoutPkg(pkg);
                        setAddonRinjani(false);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition"
                    >
                      Pesan & Akad
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Weekly Menu Rotation Section (Senin - Sabtu) */}
            <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Rotasi Menu Mingguan (Anti-Bosan)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Transparansi lauk, sayur & level pedas Senin–Sabtu
                  </p>
                </div>
                <Utensils className="w-4 h-4 text-emerald-600" />
              </div>

              {/* Day Tabs */}
              <div className="grid grid-cols-6 gap-1">
                {weeklyMenus.map((m) => (
                  <button
                    key={m.day_name}
                    onClick={() => setSelectedDay(m.day_name)}
                    className={`py-1.5 rounded-lg text-[11px] font-bold transition ${
                      selectedDay === m.day_name
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {m.day_name.slice(0, 3)}
                  </button>
                ))}
              </div>

              {/* Active Day Menu Detail */}
              {activeDayMenu && (
                <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-emerald-800">
                      Jadwal Hari {activeDayMenu.day_name}
                    </span>
                    <span className="text-[10px] font-bold bg-white text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200">
                      {activeDayMenu.halal_badge}
                    </span>
                  </div>
                  <p className="text-sm font-bold text-slate-900">
                    {activeDayMenu.main_dish} + {activeDayMenu.side_dish}
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1">
                    <span className="flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-amber-500" />
                      {activeDayMenu.chili_info}
                    </span>
                    <span className="font-semibold text-emerald-700">
                      {activeDayMenu.spice_level}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Floating Map Toggle Pill (Just like Mamikos 'Peta' button!) */}
            <div className="flex justify-center pt-1">
              <button
                onClick={() => setActiveTab("peta")}
                className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-lg transition"
              >
                <MapIcon className="w-4 h-4 text-emerald-400" /> Buka Peta Zona Kos
              </button>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: PETA INTERAKTIF ==================== */}
        {activeTab === "peta" && (
          <InteractiveMap
            selectedZone={selectedZone}
            onSelectZone={(z) => setSelectedZone(z)}
            onBackToList={() => setActiveTab("cari")}
          />
        )}

        {/* ==================== TAB 3: LANGGANAN SAYA (PAUSE H-1 & GARANSI) ==================== */}
        {activeTab === "langganan" && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
              <h2 className="text-lg font-extrabold text-slate-900">
                Langganan & PO Saya
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Kelola jadwal antar, aktifkan fitur{" "}
                <strong className="text-emerald-700">Jeda Langganan (Pause H-1)</strong>, atau klaim Garansi Amanah.
              </p>
            </div>

            {orders.length === 0 ? (
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Belum Ada Paket Katering Aktif
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Mulai berlangganan atau pesan PO harian mulai Rp15.000 dengan Akad Salam yang transparan.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("cari")}
                  className="bg-emerald-600 text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-sm"
                >
                  Pilih Paket Sekarang
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((ord) => (
                  <div
                    key={ord.id}
                    className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded">
                          {ord.akad_status}
                        </span>
                        <h3 className="text-sm font-extrabold text-slate-900 mt-1">
                          {ord.package_name}
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          {ord.kos_location} • {ord.delivery_slot}
                        </p>
                      </div>
                      <span className="text-sm font-extrabold text-emerald-700">
                        Rp{Number(ord.total_price).toLocaleString("id-ID")}
                      </span>
                    </div>

                    {ord.addon_rinjani && (
                      <div className="text-[11px] font-semibold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg">
                        + Add-On Porsi Rinjani (Ekstra Nasi 1,5x Lipat)
                      </div>
                    )}

                    <div
                      className={`p-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                        ord.is_paused
                          ? "bg-amber-50 text-amber-800 border border-amber-200"
                          : ord.warranty_claimed
                          ? "bg-blue-50 text-blue-800 border border-blue-200"
                          : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                      }`}
                    >
                      <Clock className="w-4 h-4 shrink-0" />
                      <span>{ord.order_status}</span>
                    </div>

                    {/* Action Buttons: Pause H-1 & Garansi Amanah */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        onClick={() => handleTogglePause(ord.id)}
                        className={`flex items-center justify-center gap-1.5 text-xs font-bold py-2.5 px-3 rounded-xl border transition ${
                          ord.is_paused
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100"
                        }`}
                      >
                        {ord.is_paused ? (
                          <>
                            <PlayCircle className="w-3.5 h-3.5" /> Lanjutkan Antar
                          </>
                        ) : (
                          <>
                            <PauseCircle className="w-3.5 h-3.5" /> Jeda (Pause H-1)
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => handleClaimWarranty(ord.id)}
                        disabled={ord.warranty_claimed}
                        className="flex items-center justify-center gap-1.5 text-xs font-bold py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition"
                      >
                        <AlertTriangle className="w-3.5 h-3.5 text-rose-500" />
                        {ord.warranty_claimed ? "Garansi Diajukan" : "Garansi Amanah"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ==================== TAB 4: DAPUR HALAL, AKAD & ULASAN ==================== */}
        {activeTab === "dapur" && (
          <div className="space-y-4">
            {/* Transparansi Dapur Halal */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                <div>
                  <h2 className="text-base font-extrabold text-slate-900">
                    Galeri Transparansi Dapur Halal
                  </h2>
                  <p className="text-[11px] text-slate-500">
                    Jaminan bahan halal, kebersihan dapur & bebas gharar
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {KITCHEN_TRANSPARENCY.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold text-slate-900">
                        {item.title}
                      </h3>
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                        {item.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Prinsip & Alur Akad Syariah */}
            <div className="bg-emerald-900 text-white p-4 rounded-2xl shadow-sm space-y-2.5">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-emerald-300" />
                <h3 className="text-sm font-extrabold">
                  Prinsip Muamalah & Akad Syariah
                </h3>
              </div>
              <ul className="text-xs text-emerald-100 space-y-1.5 leading-relaxed">
                <li>
                  • <strong className="text-white">Bebas Gharar:</strong> Takaran porsi, komposisi lauk, level pedas, dan harga Rp15.000 transparan sejak awal.
                </li>
                <li>
                  • <strong className="text-white">Akad Salam / Istishna&apos;:</strong> Pesanan PO disepakati spesifikasi dan waktu antarnya (11.30 & 18.30 WIB) sebelum transaksi.
                </li>
                <li>
                  • <strong className="text-white">Garansi Amanah:</strong> Penggantian porsi baru atau refund 100% jika makanan telat di luar kesepakatan atau dingin/basi.
                </li>
              </ul>
            </div>

            {/* Testimoni Mahasiswa Kos Seturan / UII */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-slate-900">
                  Testimoni Penghuni Kos Seturan & UII
                </h3>
                <span className="text-xs font-bold text-amber-600 flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" /> 4.97
                </span>
              </div>

              <div className="space-y-2.5">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {rev.student_name}
                        </p>
                        <p className="text-[10px] text-slate-400">{rev.kos_area}</p>
                      </div>
                      <span className="text-[11px] font-bold text-amber-600 flex items-center gap-0.5">
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                        {Number(rev.rating).toFixed(1)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                ))}
              </div>

              {/* Add Review Form */}
              <form onSubmit={handleAddReview} className="pt-2 border-t border-slate-100 space-y-2">
                <p className="text-[11px] font-bold text-slate-700">
                  Tulis Ulasan Mahasiswa Kos
                </p>
                <input
                  type="text"
                  value={newReviewKos}
                  onChange={(e) => setNewReviewKos(e.target.value)}
                  placeholder="Nama Kos / Area (mis. Kos Putri Seturan)"
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newReviewComment}
                    onChange={(e) => setNewReviewComment(e.target.value)}
                    placeholder="Bagikan pengalaman porsi & ketepatan waktu..."
                    className="flex-1 px-3 py-2 text-xs border border-slate-200 rounded-xl"
                  />
                  <button
                    type="submit"
                    className="bg-emerald-600 text-white text-xs font-bold px-3.5 py-2 rounded-xl"
                  >
                    Kirim
                  </button>
                </div>
              </form>
            </div>

            {/* Quick Contact WhatsApp & Instagram */}
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href="https://wa.me/6281234567890?text=Assalamualaikum%20Admin%20KosBite%20Syariah"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 bg-emerald-600 text-white text-xs font-bold py-3 rounded-xl shadow-sm"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp Admin
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 bg-slate-900 text-white text-xs font-bold py-3 rounded-xl shadow-sm"
              >
                <Instagram className="w-4 h-4" /> @kosbite.syariah
              </a>
            </div>
          </div>
        )}

        {/* ==================== TAB 5: PROFIL (MAMIKOS PROFILE STYLE) ==================== */}
        {activeTab === "profil" && (
          <div className="space-y-4">
            {!currentUser ? (
              <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                  <User className="w-6 h-6" />
                </div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Masuk ke Akun KosBite Syariah
                </h2>
                <p className="text-xs text-slate-500">
                  Gunakan Email, Nomor HP, atau Username untuk menyimpan alamat kos dan mengelola fitur Pause H-1.
                </p>
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="w-full bg-emerald-600 text-white text-xs font-bold py-3 rounded-xl"
                >
                  Masuk / Daftar Sekarang
                </button>
              </div>
            ) : (
              <>
                {/* Profile Progress Header (Mamikos Style) */}
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-600 text-white font-extrabold text-lg flex items-center justify-center">
                      {currentUser.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900">
                        {currentUser.full_name}
                      </h2>
                      <p className="text-xs text-slate-500">
                        @{currentUser.username} • {currentUser.phone}
                      </p>
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div>
                    <div className="flex justify-between text-[11px] font-bold mb-1">
                      <span className="text-emerald-700">100% Profil Kos Lengkap</span>
                      <span className="text-slate-400">Terverifikasi</span>
                    </div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="w-full h-full bg-emerald-500 rounded-full"></div>
                    </div>
                  </div>
                </div>

                {/* Reward & BitePoin Card */}
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                      <Award className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">
                        BitePoin Syariah
                      </p>
                      <p className="text-[11px] text-slate-500">
                        Tukarkan poin untuk Add-On Porsi Rinjani gratis
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-extrabold text-amber-600">
                    {currentUser.bite_poin || 150} Poin
                  </span>
                </div>

                {/* Student & Kos Details */}
                <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm space-y-2.5 text-xs">
                  <h3 className="font-extrabold text-slate-900">
                    Informasi Pengantaran Indekos
                  </h3>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-400">Email</span>
                    <span className="font-semibold text-slate-800">
                      {currentUser.auth_email}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-400">Kampus / Fakultas</span>
                    <span className="font-semibold text-slate-800">
                      {currentUser.campus_faculty}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-400">Nama Indekos</span>
                    <span className="font-semibold text-slate-800">
                      {currentUser.kos_name}
                    </span>
                  </div>
                  <div className="flex justify-between py-1.5">
                    <span className="text-slate-400">Alamat Detail</span>
                    <span className="font-semibold text-slate-800 text-right max-w-[60%]">
                      {currentUser.kos_address}
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 bg-white border border-rose-200 text-rose-600 text-xs font-bold py-3 rounded-2xl hover:bg-rose-50 transition"
                >
                  <LogOut className="w-4 h-4" /> Keluar Akun
                </button>
              </>
            )}
          </div>
        )}
      </main>

      {/* Bottom Navigation Bar (Mamikos 5-Tab Style) */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-slate-200 px-2 py-2 flex items-center justify-around z-30">
        {[
          { id: "cari", label: "Cari", icon: Search },
          { id: "peta", label: "Peta", icon: MapIcon },
          { id: "langganan", label: "Langganan", icon: Home },
          { id: "dapur", label: "Dapur Halal", icon: BookOpen },
          { id: "profil", label: "Profil", icon: User },
        ].map((item) => {
          const IconComponent = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition ${
                active ? "text-emerald-600" : "text-slate-400 hover:text-slate-600"
              }`}
            >
              <IconComponent className={`w-5 h-5 ${active ? "stroke-[2.5]" : ""}`} />
              <span className="text-[10px] font-bold">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ==================== MODAL: CHECKOUT & DIGITAL AKAD SALAM ==================== */}
      {checkoutPkg && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-3">
          <div className="bg-white w-full max-w-md rounded-3xl p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
                Digital Akad Salam (Bebas Gharar)
              </span>
              <button
                onClick={() => setCheckoutPkg(null)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                {checkoutPkg.name}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">{checkoutPkg.description}</p>
            </div>

            {/* Delivery Time Slot */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">
                Pilih Jadwal Pengantaran Hangat
              </label>
              <div className="grid grid-cols-2 gap-2">
                {["11.30 WIB (Makan Siang)", "18.30 WIB (Makan Malam)"].map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => setDeliverySlot(slot)}
                    className={`p-2.5 rounded-xl border text-xs font-bold text-left transition ${
                      deliverySlot === slot
                        ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                        : "border-slate-200 text-slate-600"
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>

            {/* Add-On Porsi Rinjani (+Rp3.000) */}
            <button
              type="button"
              onClick={() => setAddonRinjani(!addonRinjani)}
              className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition ${
                addonRinjani
                  ? "border-amber-500 bg-amber-50"
                  : "border-slate-200 hover:bg-slate-50"
              }`}
            >
              <div>
                <p className="text-xs font-extrabold text-slate-900 flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5 text-amber-600" /> Add-On &ldquo;Porsi Rinjani&rdquo;
                </p>
                <p className="text-[11px] text-slate-500">
                  Ekstra nasi 1,5x lipat (cocok untuk mahasiswa gym / lapar berat)
                </p>
              </div>
              <span className="text-xs font-extrabold text-amber-700">+Rp3.000</span>
            </button>

            {/* Akad Summary Box */}
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Harga Paket</span>
                <span className="font-bold">
                  Rp{checkoutPkg.price.toLocaleString("id-ID")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Add-On Porsi Rinjani</span>
                <span className="font-bold">
                  {addonRinjani ? "Rp3.000" : "Rp0"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Ongkir ({selectedZone.name})</span>
                <span className="font-bold text-emerald-700">
                  {selectedZone.ongkir === 0
                    ? "Rp0 (Gratis)"
                    : `Rp${selectedZone.ongkir.toLocaleString("id-ID")}`}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-extrabold text-slate-900">
                <span>Total Disepakati</span>
                <span className="text-emerald-700">
                  Rp
                  {(
                    checkoutPkg.price +
                    (addonRinjani ? 3000 : 0) +
                    (selectedZone?.ongkir || 0)
                  ).toLocaleString("id-ID")}
                </span>
              </div>
            </div>

            <button
              onClick={handleConfirmOrder}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold py-3.5 rounded-2xl shadow-md transition"
            >
              Setujui Akad Salam & Konfirmasi Pesanan
            </button>
          </div>
        </div>
      )}

      {/* ==================== MODAL: LOGIN / REGISTER (EMAIL, NO HP, USERNAME) ==================== */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-3">
          <div className="bg-white w-full max-w-md rounded-3xl p-5 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                {authMode === "login"
                  ? "Masuk ke KosBite Syariah"
                  : "Daftar Akun Mahasiswa Kos"}
              </h3>
              <button
                onClick={() => setShowAuthModal(false)}
                className="p-1.5 rounded-full bg-slate-100 text-slate-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 1-Click Demo Login for Instant Testing */}
            <button
              type="button"
              onClick={handleDemoLogin}
              className="w-full flex items-center justify-center gap-2 bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-extrabold py-2.5 px-3 rounded-xl border border-amber-300 transition"
            >
              <Sparkles className="w-4 h-4 text-amber-600" />
              Masuk Cepat Akun Demo (Presentasi UAS)
            </button>

            <div className="flex border-b border-slate-200 text-xs font-bold">
              <button
                onClick={() => setAuthMode("login")}
                className={`flex-1 py-2 border-b-2 ${
                  authMode === "login"
                    ? "border-emerald-600 text-emerald-700"
                    : "border-transparent text-slate-400"
                }`}
              >
                Login (Email / HP / Username)
              </button>
              <button
                onClick={() => setAuthMode("register")}
                className={`flex-1 py-2 border-b-2 ${
                  authMode === "register"
                    ? "border-emerald-600 text-emerald-700"
                    : "border-transparent text-slate-400"
                }`}
              >
                Daftar Baru
              </button>
            </div>

            {authMessage && (
              <p className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl">
                {authMessage}
              </p>
            )}

            {authMode === "login" ? (
              <form onSubmit={handleLoginSubmit} className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Email, Nomor WhatsApp, atau Username
                  </label>
                  <input
                    type="text"
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="Contoh: lina3alin@gmail.com / 0812xxx / salwa_uii"
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold py-3 rounded-xl shadow-sm"
                >
                  Masuk Sekarang
                </button>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="space-y-2.5">
                <input
                  type="text"
                  placeholder="Nama Lengkap Mahasiswa"
                  value={regForm.full_name}
                  onChange={(e) =>
                    setRegForm({ ...regForm, full_name: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Username"
                    value={regForm.username}
                    onChange={(e) =>
                      setRegForm({ ...regForm, username: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs"
                  />
                  <input
                    type="tel"
                    placeholder="No. WhatsApp / HP"
                    value={regForm.phone}
                    onChange={(e) =>
                      setRegForm({ ...regForm, phone: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
                <input
                  type="email"
                  placeholder="Alamat Email (mis. lina3alin@gmail.com)"
                  value={regForm.auth_email}
                  onChange={(e) =>
                    setRegForm({ ...regForm, auth_email: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs"
                />
                <input
                  type="text"
                  placeholder="Nama Indekos (mis. Kos Putri Seturan Raya)"
                  value={regForm.kos_name}
                  onChange={(e) =>
                    setRegForm({ ...regForm, kos_name: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 rounded-xl text-xs"
                />
                <button
                  type="submit"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold py-3 rounded-xl shadow-sm"
                >
                  Daftar & Klaim 150 BitePoin
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
