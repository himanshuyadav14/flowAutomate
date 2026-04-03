"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Seat, RESERVATION_TTL_MS, TIER_PRICE } from "@/types/seat";
import { generateSeats } from "@/utils/generateSeats";

const CONCURRENCY_INTERVAL_MS = 5000;
const EXPIRY_CHECK_INTERVAL_MS = 1000;

export function useSeatManager() {
  // Start with freshly generated seats (consistent SSR + client hydration)
  const [seats, setSeats] = useState<Seat[]>(() => generateSeats());
  const [hydrated, setHydrated] = useState(false);

  // Restore from localStorage after hydration
  useEffect(() => {
    try {
      const saved = localStorage.getItem("ticketSeats");
      if (saved) {
        setSeats(JSON.parse(saved) as Seat[]);
      }
    } catch {
      /* ignore */
    }
    setHydrated(true);
  }, []);

  // Persist to localStorage whenever seats change (after hydration)
  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem("ticketSeats", JSON.stringify(seats));
    } catch {
      /* ignore */
    }
  }, [seats, hydrated]);

  // ---------- derived cart ----------
  const cart = seats.filter((s) => s.status === "SELECTED");
  const totalPrice = cart.reduce((sum, s) => sum + TIER_PRICE[s.tier], 0);

  const minRemainingMs = cart.reduce<number | null>((min, s) => {
    if (!s.reservedAt) return min;
    const remaining = s.reservedAt + RESERVATION_TTL_MS - Date.now();
    if (min === null) return remaining;
    return Math.min(min, remaining);
  }, null);

  // ---------- reservation expiry check ----------
  useEffect(() => {
    const id = setInterval(() => {
      const now = Date.now();
      let expired: string[] = [];

      setSeats((prev) => {
        const next = prev.map((s) => {
          if (
            s.status === "SELECTED" &&
            s.reservedAt !== undefined &&
            now - s.reservedAt > RESERVATION_TTL_MS
          ) {
            expired.push(s.id);
            return { ...s, status: "AVAILABLE" as const, reservedAt: undefined };
          }
          return s;
        });
        return expired.length > 0 ? next : prev;
      });

      // Toast AFTER state update (outside updater fn)
      expired.forEach((id) =>
        toast.error(`Seat ${id} reservation expired!`, { id: `exp-${id}` })
      );
    }, EXPIRY_CHECK_INTERVAL_MS);

    return () => clearInterval(id);
  }, []);

  // ---------- concurrency simulation ----------
  useEffect(() => {
    const id = setInterval(() => {
      let pickedNames: string[] = [];

      setSeats((prev) => {
        const available = prev.filter((s) => s.status === "AVAILABLE");
        if (available.length === 0) return prev;

        const count = Math.min(Math.floor(Math.random() * 2) + 1, available.length);
        const picked = [...available]
          .sort(() => Math.random() - 0.5)
          .slice(0, count);

        pickedNames = picked.map((s) => s.id);
        const pickedIds = new Set(pickedNames);

        return prev.map((s) =>
          pickedIds.has(s.id) ? { ...s, status: "UNAVAILABLE" as const } : s
        );
      });

      // Toast AFTER state update
      if (pickedNames.length > 0) {
        toast(`Seats ${pickedNames.join(", ")} just booked by someone else!`, {
          icon: "⚡",
          style: { background: "#1e293b", color: "#f1f5f9" },
        });
      }
    }, CONCURRENCY_INTERVAL_MS);

    return () => clearInterval(id);
  }, []);

  // ---------- seat click ----------
  const handleSeatClick = useCallback((seatId: string) => {
    let toastMsg: { type: "error" | "success" | null; msg: string } = {
      type: null,
      msg: "",
    };

    setSeats((prev) => {
      const seat = prev.find((s) => s.id === seatId);
      if (!seat) return prev;

      if (seat.status === "UNAVAILABLE") {
        toastMsg = { type: "error", msg: "Seat just taken! Choose another." };
        return prev;
      }

      if (seat.status === "SELECTED") {
        // Deselect
        return prev.map((s) =>
          s.id === seatId
            ? { ...s, status: "AVAILABLE" as const, reservedAt: undefined }
            : s
        );
      }

      // AVAILABLE → SELECTED
      return prev.map((s) =>
        s.id === seatId
          ? { ...s, status: "SELECTED" as const, reservedAt: Date.now() }
          : s
      );
    });

    // Toast outside updater
    if (toastMsg.type === "error") {
      toast.error(toastMsg.msg, { id: `taken-${seatId}` });
    }
  }, []);

  // ---------- checkout ----------
  const handleCheckout = useCallback(() => {
    let hasSelected = false;

    setSeats((prev) => {
      hasSelected = prev.some((s) => s.status === "SELECTED");
      if (!hasSelected) return prev;
      return prev.map((s) =>
        s.status === "SELECTED"
          ? { ...s, status: "UNAVAILABLE" as const, reservedAt: undefined }
          : s
      );
    });

    // Toast after state update — use setTimeout to avoid render-during-render
    setTimeout(() => {
      if (hasSelected) {
        toast.success("🎉 Booking confirmed! Enjoy the show!", { duration: 4000 });
      } else {
        toast.error("No seats selected!");
      }
    }, 0);
  }, []);

  // ---------- reset ----------
  const handleReset = useCallback(() => {
    setSeats(generateSeats());
    toast.success("Seat map reset!", { icon: "🔄" });
  }, []);

  return {
    seats,
    cart,
    totalPrice,
    minRemainingMs,
    handleSeatClick,
    handleCheckout,
    handleReset,
  };
}
