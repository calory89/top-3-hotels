import { CATEGORY_LABEL } from "@/lib/format";
import type { Hotel } from "@/types/domain";

interface PicksMapProps {
  hotels: Hotel[];
  cityName: string;
}

/**
 * Lightweight static map placeholder.
 *
 * Deliberately dependency-free: it projects the three hotel coordinates into a
 * padded bounding box so the pin layout is geographically faithful. When
 * MapLibre lands, only the inner surface is replaced — the props stay the same.
 */
export function PicksMap({ hotels, cityName }: PicksMapProps) {
  const lats = hotels.map((h) => h.latitude);
  const lngs = hotels.map((h) => h.longitude);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const latSpan = Math.max(maxLat - minLat, 0.008);
  const lngSpan = Math.max(maxLng - minLng, 0.008);

  const project = (hotel: Hotel) => ({
    left: `${18 + ((hotel.longitude - minLng) / lngSpan) * 64}%`,
    top: `${78 - ((hotel.latitude - minLat) / latSpan) * 58}%`,
  });

  return (
    <section aria-labelledby="map-heading" className="mt-16">
      <h2 id="map-heading" className="font-display text-2xl text-foreground">
        See all 3 on map
      </h2>
      <p className="mt-1.5 text-sm text-muted-foreground">
        Relative positions of your three picks in {cityName}.
      </p>

      <div className="surface-card mt-5 overflow-hidden">
        <div className="relative h-64 w-full bg-secondary sm:h-80">
          {/* Subtle street grid stand-in */}
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.55]"
            style={{
              backgroundImage:
                "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
            }}
          />
          <div
            aria-hidden
            className="absolute inset-x-0 top-1/2 h-10 -translate-y-1/2 -rotate-6 bg-background/70"
          />
          <div aria-hidden className="absolute inset-y-0 left-1/3 w-8 rotate-3 bg-background/60" />

          {hotels.map((hotel) => {
            const pos = project(hotel);
            return (
              <div
                key={hotel.id}
                className="absolute -translate-x-1/2 -translate-y-full"
                style={pos}
              >
                <div className="flex flex-col items-center gap-1">
                  <span className="whitespace-nowrap rounded-full border border-border bg-card px-2.5 py-1 text-[0.6875rem] font-semibold text-foreground shadow-card">
                    {CATEGORY_LABEL[hotel.category]}
                  </span>
                  <span
                    aria-hidden
                    className="size-3 rounded-full border-2 border-card bg-accent shadow-card"
                  />
                </div>
              </div>
            );
          })}

          <p className="absolute bottom-3 right-4 text-[0.6875rem] text-muted-foreground">
            Schematic map preview
          </p>
        </div>
      </div>

      <ul className="mt-4 grid gap-2 sm:grid-cols-3">
        {hotels.map((hotel) => (
          <li key={hotel.id} className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{CATEGORY_LABEL[hotel.category]}</span>{" "}
            · {hotel.neighborhood}
          </li>
        ))}
      </ul>
    </section>
  );
}
