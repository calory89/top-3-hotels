import { ArrowUpRight, Check, Star } from "lucide-react";

import { resolveImage } from "@/data/images";
import { CATEGORY_LABEL, CATEGORY_TAGLINE, formatPrice, formatReviewCount, ratingWord } from "@/lib/format";
import { withStayDates } from "@/services/hotelService";
import { cn } from "@/lib/utils";
import type { City, Hotel, StayDates } from "@/types/domain";

interface HotelCardProps {
  hotel: Hotel;
  city: City;
  dates?: StayDates;
  /** Best Value gets a slightly stronger frame. */
  emphasized?: boolean;
  /** The first card is the LCP image on the destination page. */
  priority?: boolean;
}

export function HotelCard({ hotel, city, dates, emphasized = false, priority = false }: HotelCardProps) {
  const href = withStayDates(hotel.affiliateUrl, dates);

  return (
    <article
      className={cn(
        "surface-card surface-card-interactive group flex h-full flex-col overflow-hidden",
        emphasized && "border-border-strong shadow-card-hover ring-1 ring-accent/25",
      )}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={resolveImage(hotel.imageUrl)}
          alt={`${hotel.name} in ${hotel.neighborhood}, ${city.name}`}
          width={1280}
          height={960}
          loading={priority ? "eager" : "lazy"}
          fetchPriority={priority ? "high" : undefined}
          decoding="async"
          className="size-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
        />
        <div className="absolute left-4 top-4 flex items-center gap-2">
          <span
            className={cn(
              "rounded-full px-3 py-1 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] backdrop-blur",
              emphasized
                ? "bg-accent text-accent-foreground"
                : "bg-card/90 text-foreground",
            )}
          >
            {CATEGORY_LABEL[hotel.category]}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="text-xs text-muted-foreground">{CATEGORY_TAGLINE[hotel.category]}</p>

        <h3 className="mt-2 font-display text-[1.55rem] leading-tight text-foreground">
          {hotel.name}
        </h3>

        <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
          <span>
            {hotel.neighborhood}, {city.name}
          </span>
          {hotel.stars ? (
            <span className="inline-flex items-center gap-0.5" aria-label={`${hotel.stars} star hotel`}>
              {Array.from({ length: hotel.stars }).map((_, i) => (
                <Star key={i} aria-hidden className="size-3 fill-current text-accent" />
              ))}
            </span>
          ) : null}
        </p>

        <div className="mt-4 flex items-center gap-3">
          <span className="rounded-lg bg-score px-2.5 py-1 text-sm font-semibold text-score-foreground">
            {hotel.rating.toFixed(1)}
          </span>
          <span className="text-sm text-foreground">{ratingWord(hotel.rating)}</span>
          <span className="text-sm text-muted-foreground">
            {formatReviewCount(hotel.reviewCount)} reviews
          </span>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-foreground/85">
          <span className="font-semibold text-foreground">Why we picked it. </span>
          {hotel.shortReason}
        </p>

        <ul className="mt-4 space-y-1.5">
          {hotel.attributes.slice(0, 3).map((attribute) => (
            <li key={attribute} className="flex items-start gap-2 text-sm text-muted-foreground">
              <Check aria-hidden className="mt-0.5 size-3.5 shrink-0 text-accent" />
              {attribute}
            </li>
          ))}
        </ul>

        <div className="mt-auto pt-6">
          <div className="flex items-baseline gap-1.5">
            <span className="text-xl font-semibold text-foreground">
              {formatPrice(hotel.priceFrom, hotel.currency)}
            </span>
            <span className="text-sm text-muted-foreground">per night, indicative</span>
          </div>

          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer nofollow sponsored"
            className={cn(
              "mt-3 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-xl text-sm font-semibold transition-all duration-300",
              emphasized
                ? "bg-accent text-accent-foreground hover:brightness-110"
                : "bg-primary text-primary-foreground hover:bg-primary/90",
            )}
          >
            Check availability
            <ArrowUpRight aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </a>
        </div>
      </div>
    </article>
  );
}
