"use client";

import React, { memo, useMemo } from "react";
import { Seat } from "@/types/seat";
import SeatButton from "./Seat";

interface SeatGridProps {
  seats: Seat[];
  onSeatClick: (id: string) => void;
}

function SeatGrid({ seats, onSeatClick }: SeatGridProps) {
  // Build rows array (row index → seats in that row)
  const rows = useMemo(() => {
    const rowMap: Seat[][] = [];
    for (const seat of seats) {
      if (!rowMap[seat.row]) rowMap[seat.row] = [];
      rowMap[seat.row].push(seat);
    }
    // sort each row by col
    return rowMap.map((r) => r.sort((a, b) => a.col - b.col));
  }, [seats]);

  const rowLabel = (rowIdx: number) => String.fromCharCode(65 + rowIdx);

  return (
    <div className="w-full overflow-x-auto">
      {/* ── Stage ──────────────────────────────────────────────────── */}
      <div className="mb-6 mx-auto max-w-[52rem]">
        <div className="flex items-center justify-center">
          <div className="h-2 w-3/4 rounded-t-full bg-gradient-to-r from-indigo-600 via-violet-500 to-indigo-600 shadow-[0_0_20px_rgba(139,92,246,0.5)]" />
        </div>
        <p className="text-center text-xs font-semibold tracking-[0.3em] text-violet-400 mt-2">
          S T A G E
        </p>
      </div>

      {/* ── Rows ───────────────────────────────────────────────────── */}
      <div className="flex flex-col gap-1.5 mx-auto max-w-[52rem]">
        {rows.map((row, rowIdx) => (
          <div key={rowIdx} className="flex items-center gap-1.5">
            {/* Row label */}
            <span className="w-5 shrink-0 text-center text-xs font-bold text-slate-500">
              {rowLabel(rowIdx)}
            </span>

            {/* Seats */}
            <div className="grid grid-cols-10 gap-1.5 flex-1">
              {row.map((seat) => (
                <SeatButton
                  key={seat.id}
                  seat={seat}
                  onClick={onSeatClick}
                />
              ))}
            </div>

            {/* Row label (right) */}
            <span className="w-5 shrink-0 text-center text-xs font-bold text-slate-500">
              {rowLabel(rowIdx)}
            </span>
          </div>
        ))}
      </div>

      {/* ── Col numbers ────────────────────────────────────────────── */}
      <div className="flex items-center gap-1.5 mx-auto max-w-[52rem] mt-2 pl-6 pr-6">
        <div className="grid grid-cols-10 gap-1.5 flex-1">
          {Array.from({ length: 10 }, (_, i) => (
            <span
              key={i}
              className="text-center text-[10px] font-bold text-slate-600"
            >
              {i + 1}
            </span>
          ))}
        </div>
      </div>

      {/* ── Legend ─────────────────────────────────────────────────── */}
      <div className="flex flex-wrap justify-center gap-4 mt-6">
        {[
          { color: "bg-amber-500/20 border-amber-400", label: "VIP (₹350)" },
          { color: "bg-blue-500/20 border-blue-400", label: "General (₹150)" },
          { color: "bg-emerald-500 border-emerald-300", label: "Selected" },
          { color: "bg-slate-700/40 border-slate-600", label: "Unavailable" },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <span className={`w-5 h-5 rounded border-2 ${color}`} />
            <span className="text-xs text-slate-400">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default memo(SeatGrid);
