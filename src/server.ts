import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { logEvent, logPath, errFields } from "./lib/log";
import { handleSeo } from "./seo/site";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response, href?: string): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  // T40.32: one JSON line per failure (event, path, error) instead of a bare error object
  logEvent("error", "ssr_swallowed", { path: logPath(href), ...errFields(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`)) });
  return new Response(renderErrorPage(href), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "retry-after": "30" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

/** Browser security headers for every response of the top3hotels worker (8-nov-2026).
 *  CSP keeps inline scripts (the pages are server-rendered with inline JS) but blocks plugins, <base> hijacking,
 *  form posts to other sites and framing by other sites. /embed/* is meant to be framed by blogs, so it is the exception. */
function secure(res: Response, url: URL): Response {
  const h = new Headers(res.headers);
  const embed = url.pathname.startsWith("/embed");
  const ct = h.get("content-type") ?? "";
  h.set("x-content-type-options", "nosniff");
  h.set("referrer-policy", "strict-origin-when-cross-origin");
  h.set("permissions-policy", "camera=(), microphone=(self), geolocation=(self), payment=(), usb=(), serial=(), bluetooth=(), browsing-topics=(), interest-cohort=()");
  h.set("x-permitted-cross-domain-policies", "none");
  // T3.7: API, facts and internal endpoints are never indexed
  if (/^\/(api|facts|_t3)\//.test(url.pathname) && !h.has("x-robots-tag")) h.set("x-robots-tag", "noindex");
  if (ct.includes("text/html")) {
    // T3.26: Content-Language from the language prefix (English lives at the root)
    const lm = url.pathname.match(/^\/(es|de|fr|it|pt|da)(?:\/|$)/);
    if (!h.has("content-language")) h.set("content-language", lm ? lm[1]! : "en");
    // T3.8 / T3.33: date, guest and language parameters are views of the clean URL: keep them out of the index
    if (["checkin", "checkout", "hl", "adults", "group_adults", "rooms", "no_rooms", "children"].some((k) => url.searchParams.has(k)) && !h.has("x-robots-tag"))
      h.set("x-robots-tag", "noindex, follow");
    h.set("content-security-policy", `object-src 'none'; base-uri 'self'; form-action 'self' https://www.booking.com; frame-ancestors ${embed ? "*" : "'self'"}; upgrade-insecure-requests`);
    if (!embed) h.set("x-frame-options", "SAMEORIGIN");
    h.set("cross-origin-opener-policy", "same-origin-allow-popups");
  }
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
}

/** T21.15 (ronda 2): the X-Robots-Tag header says the same as the meta robots of the page (noindex pages and error pages). */
async function robotsHeader(res: Response): Promise<Response> {
  const ct = res.headers.get("content-type") ?? "";
  if (!ct.includes("text/html") || res.headers.has("x-robots-tag") || !res.body) return res;
  if (res.status >= 400) {
    const h = new Headers(res.headers);
    h.set("x-robots-tag", "noindex");
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
  }
  if (res.status !== 200) return res;
  const html = await res.text();
  const h = new Headers(res.headers);
  const m = html.slice(0, 6000).match(/<meta name="robots" content="([^"]*)"/);
  if (m && /noindex/.test(m[1]!)) h.set("x-robots-tag", m[1]!.replace(/,\s*/g, ", "));
  return new Response(html, { status: res.status, statusText: res.statusText, headers: h });
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    const url = new URL(request.url);
    const res = await handle(request, env, ctx);
    // redirects keep their own (immutable) headers object
    if (res.status >= 300 && res.status < 400) return res;
    return secure(await robotsHeader(res), url);
  },
};

async function handle(request: Request, env: unknown, ctx: unknown): Promise<Response> {
    try {
      const url = new URL(request.url);
      const readRequest = request.method === "GET" || request.method === "HEAD";
      if (url.pathname === "/top3hotels.html" && readRequest) {
        return Response.redirect(new URL("/" + url.search, url).href, 301);
      }
      if (url.pathname === "/" && readRequest) {
        // Import the same self-contained document at build time, with no internal HTTP hop.
        const html =
          request.method === "HEAD" ? null : (await import("./generated/home.html?raw")).default;
        return new Response(html, {
          status: 200,
          headers: {
            "content-type": "text/html; charset=utf-8",
            "cache-control": "public, max-age=0, must-revalidate",
          },
        });
      }
      // Real-data city, country and directory pages, sitemap, robots and the lazy catalogue API.
      const seo = await handleSeo(request, env as Record<string, unknown> | undefined);
      if (seo) return seo;
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response, request.url);
    } catch (error) {
      logEvent("error", "origin_unhandled", { path: logPath(request.url), method: request.method, ...errFields(error) }); // T40.32
      // T40.30/T40.31: friendly 500 in the page's language; never cached, so the next visit retries the real page
      return new Response(renderErrorPage(request.url), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "retry-after": "30" },
      });
    }
}

