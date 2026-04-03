"use client";

import React, { memo } from "react";
import { Seat } from "@/types/seat";

interface SeatProps {
  seat: Seat;
  onClick: (id: string) => void;
}

function SeatComponent({ seat, onClick }: SeatProps) {
  const { id, tier, status } = seat;

  const baseClasses =
    "relative flex items-center justify-center text-[10px] font-bold rounded-md cursor-pointer select-none transition-all duration-200 w-full aspect-square";

  const statusClasses: Record<string, string> = {
    AVAILABLE_VIP:
      "bg-amber-500/20 border-2 border-amber-400 text-amber-300 hover:bg-amber-400/40 hover:scale-110 hover:shadow-[0_0_10px_rgba(251,191,36,0.5)]",
    AVAILABLE_GENERAL:
      "bg-blue-500/20 border-2 border-blue-400 text-blue-300 hover:bg-blue-400/40 hover:scale-110 hover:shadow-[0_0_10px_rgba(96,165,250,0.5)]",
    SELECTED:
      "bg-emerald-500 border-2 border-emerald-300 text-white scale-105 shadow-[0_0_12px_rgba(16,185,129,0.6)] hover:bg-emerald-400 hover:scale-110",
    UNAVAILABLE:
      "bg-slate-700/40 border-2 border-slate-600 text-slate-600 cursor-not-allowed opacity-50",
  };

  const colorKey =
    status === "AVAILABLE"
      ? `AVAILABLE_${tier}`
      : status;

  return (
    <button
      id={`seat-${id}`}
      aria-label={`Seat ${id} – ${tier} – ${status}`}
      className={`${baseClasses} ${statusClasses[colorKey]}`}
      onClick={() => onClick(id)}
      disabled={status === "UNAVAILABLE"}
      title={`${id} (${tier}) — ${status}`}
    >
      {id}
    </button>
  );
}

export const SeatComponent2 = memo(SeatComponent);
export default SeatComponent2;
