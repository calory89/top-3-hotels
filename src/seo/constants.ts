/**
 * T40.17 (8-dic-2026): dates and thresholds of the origin in one place.
 * The modules that used to define them (organic.ts, t15b.ts, growth.ts, t35.ts, t36.ts, filterpages.ts)
 * now import them from here and re-export the old names, so nothing else changes. No imports here.
 *
 * Dates: ISO days (UTC). Update the matching one when that content really changes, never just to look fresh.
 */

/** Last real content change (picks, templates, texts): <lastmod> of the main sitemaps. */
export const CONTENT_DATE = "2026-11-14";
/** "Site updated" date in the footer of every page and on /internal/status. Update it when the origin is published. */
export const SITE_UPDATED = "2026-12-08";
/** "Last updated" line of /llms.txt and /llms-full.txt. */
export const LLMS_UPDATED = "2026-12-08";
/** <lastmod> and "updated" of the T35 data pages (city prices and rankings). */
export const T35_UPDATED = "2026-12-08";
/** <lastmod> and "updated" of the T36 city guides (zones, seasons, events). */
export const T36_UPDATED = "2026-12-08";

/** A "hotels near <sight>" page is indexed only when one of the three picks is within this distance (km). */
export const NEAR_MAX_KM = 2.5;
/** A filter landing page (gym, pool...) for a country needs at least this many cities. */
export const FILTER_MIN_CITIES = 3;
