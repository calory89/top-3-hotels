import { Link } from "@tanstack/react-router";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-background">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link to="/" className="brand-mark text-sm text-foreground">
              Top3Hotels
            </Link>
            <p className="mt-3 font-display text-2xl leading-snug text-foreground">
              We search. You choose from 3.
            </p>
          </div>
          <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
            Prices shown are indicative demo figures for this preview and are not live
            availability. Availability and final rates are confirmed with the hotel provider.
          </p>
        </div>
        <p className="mt-10 text-xs text-muted-foreground">
          © {new Date().getFullYear()} Top3Hotels
        </p>
      </div>
    </footer>
  );
}
