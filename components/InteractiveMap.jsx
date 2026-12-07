"use client";

import React, { useState } from "react";
import {
  MapPin,
  Navigation,
  ExternalLink,
  CheckCircle2,
  Bike,
  Clock,
  List,
} from "lucide-react";
import { KOS_ZONES } from "../lib/seedData";

export default function InteractiveMap({ selectedZone, onSelectZone, onBackToList }) {
  const [activePin, setActivePin] = useState(selectedZone || KOS_ZONES[0]);

  const handlePinClick = (zone) => {
    setActivePin(zone);
    if (onSelectZone) onSelectZone(zone);
  };

  const openGoogleMaps = (zone) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${zone.lat},${zone.lng}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const openGrabDelivery = (zone) => {
    const text = encodeURIComponent(
      `Halo Admin KosBite Syariah, saya ingin cek pengantaran katering ke titik ${zone.name} (${zone.area}).`
    );
    window.open(`https://wa.me/6281234567890?text=${text}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Top Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-2">
          <div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
              <Navigation className="w-3.5 h-3.5" /> Peta Zona Pengantaran
            </span>
            <h2 className="text-lg font-bold text-slate-900 mt-1">
              Area FBE UII & Seturan Raya
            </h2>
          </div>
          {onBackToList && (
            <button
              onClick={onBackToList}
              className="inline-flex items-center gap-1.5 text-xs font-semibold bg-slate-900 text-white px-3 py-2 rounded-xl hover:bg-slate-800 transition"
            >
              <List className="w-3.5 h-3.5" /> Lihat List
            </button>
          )}
        </div>
        <p className="text-xs text-slate-500">
          Ketuk pin klaster kos di peta untuk mengecek status{" "}
          <strong className="text-emerald-700">Gratis Ongkir Rp0</strong> dan membuka titik presisi di Google Maps.
        </p>
      </div>

      {/* Interactive Stylized Map Canvas (Seturan - Condongcatur - Babarsari) */}
      <div className="relative w-full h-80 rounded-2xl overflow-hidden border-2 border-emerald-100 shadow-md bg-[#eef4f0]">
        {/* Simulated Map Grid & Roads matching Seturan / Ringroad Utara */}
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="0 0 400 320"
          preserveAspectRatio="none"
        >
          {/* Green parks / campus blocks */}
          <rect x="135" y="105" width="75" height="55" rx="8" fill="#d1fae5" opacity="0.8" />
          <text x="145" y="135" fontSize="9" fill="#065f46" fontWeight="bold">
            Kampus FBE UII
          </text>
          <rect x="115" y="165" width="65" height="45" rx="8" fill="#dcfce7" opacity="0.7" />
          <text x="122" y="190" fontSize="8" fill="#166534">
            UPN Veteran
          </text>

          {/* Free Ongkir Radius Circle */}
          <circle
            cx="200"
            cy="165"
            r="112"
            fill="#10b981"
            fillOpacity="0.10"
            stroke="#059669"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />

          {/* Main Roads: Ringroad Utara & Jl. Seturan Raya */}
          <path
            d="M 0 155 Q 200 150 400 175"
            stroke="#fbbf24"
            strokeWidth="7"
            fill="none"
          />
          <path
            d="M 205 20 L 195 310"
            stroke="#ffffff"
            strokeWidth="6"
            fill="none"
          />
          <path
            d="M 85 155 L 70 310"
            stroke="#ffffff"
            strokeWidth="4"
            fill="none"
          />
          <path
            d="M 200 225 L 330 265"
            stroke="#ffffff"
            strokeWidth="4"
            fill="none"
          />

          {/* Road Labels */}
          <text x="235" y="148" fontSize="8" fill="#92400e" fontWeight="bold">
            Jl. Ring Road Utara
          </text>
          <text
            x="212"
            y="250"
            fontSize="8"
            fill="#475569"
            fontWeight="bold"
            transform="rotate(3 212 250)"
          >
            Jl. Seturan Raya
          </text>
          <text x="275" y="242" fontSize="8" fill="#475569">
            Babarsari
          </text>
        </svg>

        {/* Legend Badge */}
        <div className="absolute top-3 left-3 bg-white/95 backdrop-blur px-3 py-1.5 rounded-xl shadow-sm border border-emerald-100 text-[11px] flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-semibold text-slate-700">
            Lingkaran Hijau = Zona Gratis Ongkir
          </span>
        </div>

        {/* Kitchen Center Hub Pin */}
        <div
          style={{ left: "49%", top: "51%" }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none"
        >
          <div className="bg-slate-900 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
            Dapur KosBite
          </div>
        </div>

        {/* Clickable Zone Pins */}
        {KOS_ZONES.map((zone) => {
          const isSelected = activePin?.id === zone.id;
          return (
            <button
              key={zone.id}
              onClick={() => handlePinClick(zone)}
              style={{ left: `${zone.x}%`, top: `${zone.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 z-20 transition-transform ${
                isSelected ? "scale-110 z-30" : "hover:scale-105"
              }`}
            >
              <div
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-md border ${
                  isSelected
                    ? "bg-emerald-600 text-white border-white ring-4 ring-emerald-500/30"
                    : zone.ongkir === 0
                    ? "bg-white text-emerald-800 border-emerald-500"
                    : "bg-amber-50 text-amber-800 border-amber-400"
                }`}
              >
                <MapPin className="w-3 h-3 shrink-0" />
                <span>{zone.ongkir === 0 ? "Gratis Ongkir" : "Rp6rb"}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Zone Detail Card */}
      {activePin && (
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-emerald-100 space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-slate-900 text-base">
                  {activePin.name}
                </h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{activePin.area}</p>
            </div>
            <span
              className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                activePin.ongkir === 0
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-amber-100 text-amber-800"
              }`}
            >
              {activePin.ongkir === 0
                ? "Ongkir Rp0 (Gratis)"
                : `Estimasi Rp${activePin.ongkir.toLocaleString("id-ID")}`}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-1">
            <div className="bg-slate-50 p-2.5 rounded-xl text-center">
              <p className="text-[10px] text-slate-400">Jarak Dapur</p>
              <p className="text-xs font-bold text-slate-800 mt-0.5">
                {activePin.distance}
              </p>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl text-center">
              <p className="text-[10px] text-slate-400">Estimasi Tiba</p>
              <p className="text-xs font-bold text-slate-800 mt-0.5 flex items-center justify-center gap-1">
                <Clock className="w-3 h-3 text-emerald-600" /> {activePin.eta}
              </p>
            </div>
            <div className="bg-slate-50 p-2.5 rounded-xl text-center">
              <p className="text-[10px] text-slate-400">Pelanggan Kos</p>
              <p className="text-xs font-bold text-emerald-700 mt-0.5">
                {activePin.activeKosCount} Mahasiswa
              </p>
            </div>
          </div>

          {/* Google Maps & Grab / Kurir Collaboration Buttons */}
          <div className="grid grid-cols-2 gap-2.5 pt-1">
            <button
              onClick={() => openGoogleMaps(activePin)}
              className="flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2.5 px-3 rounded-xl transition"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Buka di Google Maps
            </button>
            <button
              onClick={() => openGrabDelivery(activePin)}
              className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold py-2.5 px-3 rounded-xl transition"
            >
              <Bike className="w-3.5 h-3.5" /> Kurir / GrabExpress
            </button>
          </div>
        </div>
      )}

      {/* List of All Zones */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 space-y-2.5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Pilih Cepat Klaster Indekos Sekitar Kampus
        </h4>
        {KOS_ZONES.map((z) => (
          <button
            key={z.id}
            onClick={() => handlePinClick(z)}
            className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition ${
              activePin?.id === z.id
                ? "border-emerald-500 bg-emerald-50/60"
                : "border-slate-100 hover:bg-slate-50"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2
                className={`w-4 h-4 shrink-0 ${
                  z.ongkir === 0 ? "text-emerald-600" : "text-slate-300"
                }`}
              />
              <div>
                <p className="text-xs font-bold text-slate-800">{z.name}</p>
                <p className="text-[11px] text-slate-500">
                  {z.area} • {z.distance}
                </p>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-700">
              {z.ongkir === 0 ? "GRATIS" : `Rp${z.ongkir.toLocaleString("id-ID")}`}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
