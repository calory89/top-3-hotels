import { CITIES, CITY_ALIASES, FEATURED_CITY_SLUGS } from "@/data/cities";
import { HOTELS } from "@/data/hotels";
import type {
  City,
  DestinationPicks,
  Hotel,
  HotelCategory,
  HotelDataSource,
  StayDates,
} from "@/types/domain";

/**
 * Local seed implementation of `HotelDataSource`.
 *
 * Every read the UI performs goes through this module. Swapping in Supabase
 * later means writing a second implementation of `HotelDataSource` and changing
 * the export at the bottom of this file — no component edits.
 */

const activeCities = () => CITIES.filter((c) => c.active);

export function getCityBySlugSync(slug: string): City | undefined {
  return activeCities().find((c) => c.slug === slug);
}

function hotelFor(cityId: string, category: HotelCategory): Hotel | undefined {
  return HOTELS.find((h) => h.cityId === cityId && h.category === category && h.active);
}

export function getDestinationPicksSync(slug: string): DestinationPicks | null {
  const city = getCityBySlugSync(slug);
  if (!city) return null;
  const budget = hotelFor(city.id, "budget");
  const bestValue = hotelFor(city.id, "best_value");
  const luxury = hotelFor(city.id, "luxury");
  if (!budget || !bestValue || !luxury) return null;
  return { city, budget, bestValue, luxury };
}

export interface CitySuggestion {
  city: City;
  /** Lower is better. */
  score: number;
}

/**
 * Instant, synchronous autocomplete over the seeded city list.
 * Ranking: prefix match on name > prefix match on alias > substring match.
 */
export function searchCities(query: string, limit = 6): City[] {
  const q = query.trim().toLowerCase();
  if (!q) return FEATURED_CITY_SLUGS.map(getCityBySlugSync).filter(Boolean).slice(0, limit) as City[];

  const results: CitySuggestion[] = [];
  for (const city of activeCities()) {
    const name = city.name.toLowerCase();
    const country = city.country.toLowerCase();
    const aliases = CITY_ALIASES[city.slug] ?? [];
    let score = Number.POSITIVE_INFINITY;

    if (name.startsWith(q)) score = 0;
    else if (aliases.some((a) => a.startsWith(q))) score = 1;
    else if (name.includes(q)) score = 2;
    else if (aliases.some((a) => a.includes(q))) score = 3;
    else if (country.startsWith(q)) score = 4;
    else if (country.includes(q)) score = 5;

    if (score !== Number.POSITIVE_INFINITY) results.push({ city, score });
  }

  return results
    .sort((a, b) => a.score - b.score || a.city.name.localeCompare(b.city.name))
    .slice(0, limit)
    .map((r) => r.city);
}

export const localHotelDataSource: HotelDataSource = {
  async listCities() {
    return activeCities();
  },
  async getCityBySlug(slug) {
    return getCityBySlugSync(slug) ?? null;
  },
  async getDestinationPicks(slug, _dates?: StayDates) {
    // `_dates` is accepted today and ignored: demo prices are indicative.
    // A supplier-backed implementation will use it to price the exact stay.
    return getDestinationPicksSync(slug);
  },
};

export const hotelDataSource = localHotelDataSource;

/**
 * Appends the stay window to an affiliate deep link when the user supplied one.
 */
export function withStayDates(affiliateUrl: string, dates?: StayDates): string {
  if (!dates?.checkIn || !dates?.checkOut) return affiliateUrl;
  const url = new URL(affiliateUrl);
  url.searchParams.set("checkin", dates.checkIn);
  url.searchParams.set("checkout", dates.checkOut);
  return url.toString();
}
