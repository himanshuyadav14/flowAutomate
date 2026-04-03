"use client";

import React, { useEffect, useState } from "react";
import { Seat, TIER_PRICE, RESERVATION_TTL_MS } from "@/types/seat";

interface CartPanelProps {
  cart: Seat[];
  totalPrice: number;
  minRemainingMs: number | null;
  onCheckout: () => void;
  onReset: () => void;
}

function formatCountdown(ms: number): string {
  if (ms <= 0) return "00:00";
  const totalSec = Math.ceil(ms / 1000);
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
}

export default function CartPanel({
  cart,
  totalPrice,
  minRemainingMs,
  onCheckout,
  onReset,
}: CartPanelProps) {
  // Local ticker for smooth countdown; updates from parent's minRemainingMs
  const [displayMs, setDisplayMs] = useState<number | null>(minRemainingMs);

  useEffect(() => {
    setDisplayMs(minRemainingMs);
  }, [minRemainingMs]);

  useEffect(() => {
    if (displayMs === null) return;
    const id = setInterval(() => {
      setDisplayMs((prev) => (prev !== null ? Math.max(0, prev - 1000) : null));
    }, 1000);
    return () => clearInterval(id);
  }, [displayMs !== null]);

  const isExpiringSoon = displayMs !== null && displayMs < 60_000;

  return (
    <aside className="flex flex-col gap-4 w-full">
      {/* ── Header ──────────────────────────────────────────────── */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">Your Cart</h2>
        <span className="text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded-full">
          {cart.length} seat{cart.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* ── Timer ───────────────────────────────────────────────── */}
      {cart.length > 0 && displayMs !== null && (
        <div
          className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
            isExpiringSoon
              ? "bg-red-900/40 text-red-300 border border-red-700 animate-pulse"
              : "bg-slate-800 text-emerald-400 border border-slate-700"
          }`}
        >
          <span className="text-lg">⏱</span>
          <span>
            {isExpiringSoon ? "Expires soon! " : "Expires in "}
            <span className="font-mono text-base">{formatCountdown(displayMs)}</span>
          </span>
        </div>
      )}

      {/* ── Seat list ───────────────────────────────────────────── */}
      <div className="flex-1 overflow-y-auto space-y-2 max-h-[320px] pr-1">
        {cart.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-8">
            No seats selected yet.
            <br />
            <span className="text-slate-600">Click a seat to get started!</span>
          </p>
        ) : (
          cart.map((seat) => {
            const remaining =
              seat.reservedAt !== undefined
                ? seat.reservedAt + RESERVATION_TTL_MS - Date.now()
                : null;
            const pct = remaining !== null ? Math.max(0, (remaining / RESERVATION_TTL_MS) * 100) : 100;

            return (
              <div
                key={seat.id}
                className="group relative flex items-center justify-between bg-slate-800/60 border border-slate-700 rounded-lg px-3 py-2 overflow-hidden"
              >
                {/* progress bar background */}
                <div
                  className="absolute inset-0 bg-emerald-500/10 origin-left transition-all duration-1000"
                  style={{ width: `${pct}%` }}
                />
                <div className="relative flex items-center gap-2">
                  <span
                    className={`w-7 h-7 flex items-center justify-center rounded text-[10px] font-bold ${
                      seat.tier === "VIP"
                        ? "bg-amber-500/20 border border-amber-400 text-amber-300"
                        : "bg-blue-500/20 border border-blue-400 text-blue-300"
                    }`}
                  >
                    {seat.id}
                  </span>
                  <span className="text-xs text-slate-400">
                    {seat.tier}
                    {seat.tier === "VIP" && " ⭐"}
                  </span>
                </div>
                <span className="relative text-sm font-bold text-white">
                  ₹{TIER_PRICE[seat.tier]}
                </span>
              </div>
            );
          })
        )}
      </div>

      {/* ── Total ───────────────────────────────────────────────── */}
      {cart.length > 0 && (
        <div className="flex items-center justify-between border-t border-slate-700 pt-3">
          <span className="text-sm text-slate-400">Total</span>
          <span className="text-xl font-extrabold bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
            ₹{totalPrice.toLocaleString("en-IN")}
          </span>
        </div>
      )}

      {/* ── Actions ─────────────────────────────────────────────── */}
      <button
        id="checkout-btn"
        disabled={cart.length === 0}
        onClick={onCheckout}
        className="w-full py-3 rounded-xl font-bold text-sm tracking-wide transition-all duration-200 disabled:opacity-40 disabled:cursor-not-allowed bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white shadow-lg hover:shadow-emerald-500/30 hover:scale-[1.02] active:scale-95"
      >
        🎟 Confirm Booking
      </button>

      <button
        id="reset-btn"
        onClick={onReset}
        className="w-full py-2 rounded-xl font-semibold text-xs tracking-wide text-slate-400 border border-slate-700 hover:border-slate-500 hover:text-white transition-all duration-200"
      >
        🔄 Reset Seat Map
      </button>
    </aside>
  );
}
