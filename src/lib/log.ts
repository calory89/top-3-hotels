/**
 * T40.32 (8-dic-2026): structured logs for the origin worker.
 * One JSON object per line, so Cloudflare's log view (Workers Logs / wrangler tail) can filter by
 * `event`, `path` or `level`. Never log query strings, cookies, IPs or request bodies (no personal data).
 */
export type LogLevel = "info" | "warn" | "error";

export function logEvent(
  level: LogLevel,
  event: string,
  fields: Record<string, unknown> = {},
): void {
  const line = JSON.stringify({ t: new Date().toISOString(), level, event, ...fields });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

/** Path only (no query string), trimmed, for log lines. */
export const logPath = (href?: string): string => {
  try {
    return href ? new URL(href).pathname.slice(0, 200) : "";
  } catch {
    return "";
  }
};

/** Error as plain fields (name, message, first stack lines). */
export const errFields = (e: unknown): Record<string, unknown> =>
  e instanceof Error
    ? {
        err: e.name,
        msg: e.message.slice(0, 300),
        stack: (e.stack ?? "").split("\n").slice(0, 4).join(" | "),
      }
    : { err: "non-error", msg: String(e).slice(0, 300) };
