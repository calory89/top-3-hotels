/**
 * Core domain models for Top3Hotels.
 *
 * These types are intentionally flat and serialisable so they can map 1:1 to
 * Supabase tables (`cities`, `hotels`) later without touching the frontend.
 * Field names use camelCase in the app; a thin mapping layer at the data-source
 * boundary can translate snake_case columns when the backend lands.
 */

export type HotelCategory = "budget" | "best_value" | "luxury";

export const HOTEL_CATEGORIES: readonly HotelCategory[] = [
  "budget",
  "best_value",
  "luxury",
] as const;

export interface City {
  id: string;
  name: string;
  /** URL segment, unique and stable. e.g. "rome" */
  slug: string;
  country: string;
  /** ISO 3166-1 alpha-2 */
  countryCode: string;
  latitude: number;
  longitude: number;
  /** Absolute or bundled image reference for hero/OG usage. */
  heroImage: string;
  active: boolean;
}

export interface Hotel {
  id: string;
  /** External supplier identifier (Booking.com hotel id) once integrated. */
  bookingId: string | null;
  cityId: string;
  name: string;
  slug: string;
  category: HotelCategory;
  /** Deep link to the supplier with affiliate parameters. */
  affiliateUrl: string;
  imageUrl: string;
  latitude: number;
  longitude: number;
  /**
   * Indicative nightly price. DEMO DATA in this MVP — not live availability.
   * Replace with supplier-sourced pricing keyed by stay dates.
   */
  priceFrom: number;
  currency: string;
  /** Review score on a 0-10 scale. */
  rating: number;
  reviewCount: number;
  /** Official star classification, when published. */
  stars: number | null;
  neighborhood: string;
  /** One-sentence editorial rationale shown on the card. */
  shortReason: string;
  /** Short trust/value attributes, 2-3 rendered on the card. */
  attributes: string[];
  /** ISO timestamp of the last data refresh. */
  lastChecked: string;
  active: boolean;
}

/** A city plus exactly one active hotel per category. */
export interface DestinationPicks {
  city: City;
  budget: Hotel;
  bestValue: Hotel;
  luxury: Hotel;
}

/** Optional stay window. Absent on first load; refines pricing when provided. */
export interface StayDates {
  checkIn?: string | undefined;
  checkOut?: string | undefined;
}

/**
 * Data-source contract. The local seed implements this today; a Supabase or
 * Booking-backed implementation can be swapped in without UI changes.
 */
export interface HotelDataSource {
  listCities(): Promise<City[]>;
  getCityBySlug(slug: string): Promise<City | null>;
  getDestinationPicks(slug: string, dates?: StayDates): Promise<DestinationPicks | null>;
}
