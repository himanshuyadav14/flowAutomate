"use client";

import dynamic from "next/dynamic";
import { Toaster } from "react-hot-toast";
import { useSeatManager } from "@/hooks/useSeatManager";

// Lazy-load heavy grid component to avoid SSR issues
const SeatGrid = dynamic(() => import("./components/SeatGrid"), { ssr: false });
const CartPanel = dynamic(() => import("./components/CartPanel"), { ssr: false });

export default function HomePage() {
  const {
    seats,
    cart,
    totalPrice,
    minRemainingMs,
    handleSeatClick,
    handleCheckout,
    handleReset,
  } = useSeatManager();

  const available = seats.filter((s) => s.status === "AVAILABLE").length;
  const unavailable = seats.filter((s) => s.status === "UNAVAILABLE").length;

  return (
    <main className="min-h-screen bg-[#080c14] text-white">
      <Toaster
        position="top-right"
        toastOptions={{
          className: "!bg-slate-900 !text-slate-100 !border !border-slate-700",
          duration: 3000,
        }}
      />

      {/* ── Header ──────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 border-b border-slate-800 bg-[#080c14]/90 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 shadow-lg shadow-violet-500/20">
              🎭
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight leading-none bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
                FlowAutomate Tickets
              </h1>
              <p className="text-[10px] text-slate-500 leading-none mt-0.5">
                Live Seat Booking · High Concurrency Mode
              </p>
            </div>
          </div>

          {/* Stats bar */}
          <div className="flex items-center gap-3 text-xs">
            <Chip color="blue" label={`${available} Available`} />
            <Chip color="emerald" label={`${cart.length} Selected`} />
            <Chip color="slate" label={`${unavailable} Taken`} />
          </div>

          {/* Live indicator */}
          <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-semibold">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            LIVE
          </div>
        </div>
      </header>

      {/* ── Body ────────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 py-6 flex flex-col lg:flex-row gap-6">
        {/* Seat grid */}
        <section className="flex-1 min-w-0 bg-slate-900/50 border border-slate-800 rounded-2xl p-4 md:p-6 shadow-xl">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-white">Select Your Seats</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Seats update every 5 s — book fast!
              </p>
            </div>
            <div className="text-xs text-slate-600 bg-slate-800 rounded-lg px-3 py-1.5 flex items-center gap-1">
              <span className="text-amber-400">⭐</span> Rows A–B: VIP
            </div>
          </div>
          <SeatGrid seats={seats} onSeatClick={handleSeatClick} />
        </section>

        {/* Cart */}
        <aside className="w-full lg:w-72 xl:w-80 bg-slate-900/50 border border-slate-800 rounded-2xl p-4 md:p-6 shadow-xl">
          <CartPanel
            cart={cart}
            totalPrice={totalPrice}
            minRemainingMs={minRemainingMs}
            onCheckout={handleCheckout}
            onReset={handleReset}
          />
        </aside>
      </div>
    </main>
  );
}

// ---------- Small helper component ----------
function Chip({ color, label }: { color: string; label: string }) {
  const colors: Record<string, string> = {
    blue: "bg-blue-900/40 text-blue-300 border-blue-800",
    emerald: "bg-emerald-900/40 text-emerald-300 border-emerald-800",
    slate: "bg-slate-800 text-slate-400 border-slate-700",
    amber: "bg-amber-900/40 text-amber-300 border-amber-800",
  };
  return (
    <span className={`px-2 py-1 rounded-full border font-medium ${colors[color]}`}>
      {label}
    </span>
  );
}
