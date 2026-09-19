/**
 * Selection & scoring service (placeholder implementation).
 *
 * This module is the single place where "which 3 hotels?" is decided. Today it
 * runs client-side over seeded demo data; the same pure functions are intended
 * to run server-side over Booking-sourced candidates (a nightly job that writes
 * the winning 3 rows per city).
 *
 * Quality policy
 * --------------
 * - Preferred review-score target: >= 9.0.
 * - If a destination has insufficient supply at 9.0, relax in small steps
 *   (9.0 -> 8.8 -> 8.6) down to a HARD FLOOR of 8.5. Below that we would rather
 *   show nothing for a category than recommend a weak hotel.
 * - Review volume matters: a 9.4 with 80 reviews is less trustworthy than a 9.1
 *   with 4,000 reviews.
 *
 * Category intent
 * ---------------
 * - budget:     best achievable quality among affordable options (NOT cheapest).
 * - best_value: best total balance of quality, price and location.
 * - luxury:     best premium experience, penalising obviously poor value.
 */

import type { Hotel, HotelCategory } from "@/types/domain";

/** Extra signals a supplier feed provides that the display model does not need. */
export interface HotelSignals {
  /** Distance in km from the city centroid / main tourist core. */
  distanceToCenterKm: number;
  /** Median nightly price for comparable hotels in this city, same currency. */
  marketMedianPrice: number;
  /** 0-1 share of amenities the hotel offers from a category-relevant checklist. */
  facilityScore?: number;
}

export type ScoringCandidate = Hotel & HotelSignals;

export interface CategoryWeights {
  rating: number;
  price: number;
  location: number;
  reviewVolume: number;
  quality: number;
}

export interface ScoringConfig {
  /** Preferred minimum review score. */
  targetRating: number;
  /** Relaxation ladder applied when supply is thin. */
  fallbackRatings: number[];
  /** Absolute quality floor; never recommend below this. */
  hardRatingFloor: number;
  /** Review count at which volume confidence saturates. */
  reviewVolumeSaturation: number;
  /** Distance (km) beyond which location scores ~0. */
  centralityRangeKm: number;
  weights: Record<HotelCategory, CategoryWeights>;
}

export const DEFAULT_SCORING_CONFIG: ScoringConfig = {
  targetRating: 9.0,
  fallbackRatings: [9.0, 8.8, 8.6, 8.5],
  hardRatingFloor: 8.5,
  reviewVolumeSaturation: 3000,
  centralityRangeKm: 6,
  weights: {
    // Affordable, but quality-led: rating still dominates price.
    budget: { rating: 0.4, price: 0.28, location: 0.14, reviewVolume: 0.12, quality: 0.06 },
    // Balance is the whole point of this category.
    best_value: { rating: 0.34, price: 0.24, location: 0.2, reviewVolume: 0.12, quality: 0.1 },
    // Premium first, with a value guard so we avoid overpriced trophies.
    luxury: { rating: 0.36, price: 0.12, location: 0.18, reviewVolume: 0.1, quality: 0.24 },
  },
};

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

/** 8.0 -> 0, 10.0 -> 1. Scores below 8 are effectively out of consideration. */
export function ratingScore(rating: number): number {
  return clamp01((rating - 8) / 2);
}

/**
 * Price score is relative to the local market median, not absolute money.
 * Budget/best value reward being below median; luxury rewards not being absurd.
 */
export function priceScore(
  price: number,
  marketMedianPrice: number,
  category: HotelCategory,
): number {
  if (marketMedianPrice <= 0) return 0.5;
  const ratio = price / marketMedianPrice;
  if (category === "luxury") {
    // Premium hotels are expected above median; penalise beyond ~2.6x.
    return clamp01((2.6 - ratio) / 1.6);
  }
  // 0.5x median -> 1, 1.5x median -> 0.
  return clamp01((1.5 - ratio) / 1.0);
}

/** Centrality: walkable-to-core beats a cheap room in the suburbs. */
export function locationScore(distanceToCenterKm: number, rangeKm: number): number {
  return clamp01(1 - distanceToCenterKm / rangeKm);
}

/** Logarithmic confidence in the review score. */
export function reviewVolumeScore(reviewCount: number, saturation: number): number {
  if (reviewCount <= 0) return 0;
  return clamp01(Math.log10(1 + reviewCount) / Math.log10(1 + saturation));
}

/** Star class + facility breadth, used mainly to separate real luxury. */
export function qualityScore(stars: number | null, facilityScore = 0.5): number {
  const starPart = stars ? clamp01((stars - 2) / 3) : 0.4;
  return clamp01(starPart * 0.65 + clamp01(facilityScore) * 0.35);
}

export interface ScoreBreakdown {
  total: number;
  rating: number;
  price: number;
  location: number;
  reviewVolume: number;
  quality: number;
}

export function scoreCandidate(
  candidate: ScoringCandidate,
  category: HotelCategory,
  config: ScoringConfig = DEFAULT_SCORING_CONFIG,
): ScoreBreakdown {
  const w = config.weights[category];
  const parts = {
    rating: ratingScore(candidate.rating),
    price: priceScore(candidate.priceFrom, candidate.marketMedianPrice, category),
    location: locationScore(candidate.distanceToCenterKm, config.centralityRangeKm),
    reviewVolume: reviewVolumeScore(candidate.reviewCount, config.reviewVolumeSaturation),
    quality: qualityScore(candidate.stars, candidate.facilityScore),
  };
  const total =
    parts.rating * w.rating +
    parts.price * w.price +
    parts.location * w.location +
    parts.reviewVolume * w.reviewVolume +
    parts.quality * w.quality;
  return { total, ...parts };
}

/**
 * Pick the single winner for a category, walking the quality ladder until at
 * least one candidate qualifies. Returns null when even the hard floor yields
 * nothing — the caller should then omit the category rather than downgrade it.
 */
export function selectCategoryWinner(
  candidates: ScoringCandidate[],
  category: HotelCategory,
  config: ScoringConfig = DEFAULT_SCORING_CONFIG,
): ScoringCandidate | null {
  const pool = candidates.filter((c) => c.active);
  for (const floor of config.fallbackRatings) {
    const eligible = pool.filter(
      (c) => c.rating >= Math.max(floor, config.hardRatingFloor),
    );
    if (eligible.length === 0) continue;
    return eligible
      .map((c) => ({ c, s: scoreCandidate(c, category, config).total }))
      .sort((a, b) => b.s - a.s)[0]!.c;
  }
  return null;
}

/**
 * Pick one hotel per category, never repeating the same hotel across categories.
 * Order matters: luxury and budget claim their specialists first, best value
 * then takes the strongest remaining balance.
 */
export function selectTopThree(
  candidates: ScoringCandidate[],
  config: ScoringConfig = DEFAULT_SCORING_CONFIG,
): Partial<Record<HotelCategory, ScoringCandidate>> {
  const taken = new Set<string>();
  const result: Partial<Record<HotelCategory, ScoringCandidate>> = {};
  const order: HotelCategory[] = ["luxury", "budget", "best_value"];
  for (const category of order) {
    const pool = candidates.filter((c) => !taken.has(c.id));
    const winner = selectCategoryWinner(pool, category, config);
    if (winner) {
      result[category] = winner;
      taken.add(winner.id);
    }
  }
  return result;
}

/** Human-readable explanation, useful for admin tooling and QA later. */
export function explainScore(breakdown: ScoreBreakdown): string {
  const pct = (n: number) => `${Math.round(n * 100)}%`;
  return [
    `score ${breakdown.total.toFixed(3)}`,
    `reviews ${pct(breakdown.rating)}`,
    `price ${pct(breakdown.price)}`,
    `location ${pct(breakdown.location)}`,
    `volume ${pct(breakdown.reviewVolume)}`,
    `quality ${pct(breakdown.quality)}`,
  ].join(" · ");
}
