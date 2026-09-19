import type { HotelCategory } from "@/types/domain";

export const CATEGORY_LABEL: Record<HotelCategory, string> = {
  budget: "Budget",
  best_value: "Best Value",
  luxury: "Luxury",
};

export const CATEGORY_TAGLINE: Record<HotelCategory, string> = {
  budget: "Best quality you can get affordably",
  best_value: "The strongest overall balance",
  luxury: "Premium, without wasted money",
};

export function formatPrice(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatReviewCount(count: number): string {
  return new Intl.NumberFormat("en-US").format(count);
}

export function ratingWord(rating: number): string {
  if (rating >= 9.3) return "Exceptional";
  if (rating >= 9) return "Superb";
  if (rating >= 8.5) return "Excellent";
  return "Very good";
}
