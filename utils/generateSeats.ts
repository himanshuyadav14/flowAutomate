import { Seat, SeatTier } from "@/types/seat";

const ROWS = 10;
const COLS = 10;

/**
 * Generates a 10×10 grid of seats.
 * Rows 0–1 → VIP (₹350), Rows 2–9 → GENERAL (₹150)
 */
export function generateSeats(): Seat[] {
  const seats: Seat[] = [];

  for (let row = 0; row < ROWS; row++) {
    const tier: SeatTier = row < 2 ? "VIP" : "GENERAL";
    for (let col = 0; col < COLS; col++) {
      const id = `${String.fromCharCode(65 + row)}${col + 1}`; // A1, A2 … J10
      seats.push({
        id,
        row,
        col,
        tier,
        status: "AVAILABLE",
      });
    }
  }

  return seats;
}
