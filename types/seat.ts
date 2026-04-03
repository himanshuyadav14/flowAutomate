export type SeatStatus = "AVAILABLE" | "SELECTED" | "UNAVAILABLE";
export type SeatTier = "VIP" | "GENERAL";

export interface Seat {
  id: string;
  row: number;
  col: number;
  tier: SeatTier;
  status: SeatStatus;
  reservedAt?: number; // timestamp in ms
}

export const TIER_PRICE: Record<SeatTier, number> = {
  VIP: 350,
  GENERAL: 150,
};

export const RESERVATION_TTL_MS = 5 * 60 * 1000; // 5 minutes
