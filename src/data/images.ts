import hotelBudget1 from "@/assets/hotel-budget-1.jpg";
import hotelBudget2 from "@/assets/hotel-budget-2.jpg";
import hotelValue1 from "@/assets/hotel-value-1.jpg";
import hotelValue2 from "@/assets/hotel-value-2.jpg";
import hotelLuxury1 from "@/assets/hotel-luxury-1.jpg";
import hotelLuxury2 from "@/assets/hotel-luxury-2.jpg";

/**
 * Demo photography registry.
 *
 * Seed rows store an image *key* rather than a remote URL so the MVP ships no
 * third-party image dependency. When supplier photos arrive, `imageUrl` will
 * hold a real absolute URL and `resolveImage` will simply pass it through.
 */
const REGISTRY: Record<string, string> = {
  "hotel-budget-1": hotelBudget1,
  "hotel-budget-2": hotelBudget2,
  "hotel-value-1": hotelValue1,
  "hotel-value-2": hotelValue2,
  "hotel-luxury-1": hotelLuxury1,
  "hotel-luxury-2": hotelLuxury2,
};

export function resolveImage(keyOrUrl: string): string {
  if (/^https?:\/\//.test(keyOrUrl)) return keyOrUrl;
  return REGISTRY[keyOrUrl] ?? hotelValue1;
}
