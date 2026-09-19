import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";

import { BrandHeader } from "@/components/BrandHeader";
import { DestinationSearch } from "@/components/DestinationSearch";
import { HotelCard } from "@/components/HotelCard";
import { HowWeChoose } from "@/components/HowWeChoose";
import { PicksMap } from "@/components/PicksMap";
import { SiteFooter } from "@/components/SiteFooter";
import { getDestinationPicksSync } from "@/services/hotelService";

interface DestinationSearchParams {
  checkIn?: string | undefined;
  checkOut?: string | undefined;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const asDate = (value: unknown): string | undefined =>
  typeof value === "string" && ISO_DATE.test(value) ? value : undefined;

export const Route = createFileRoute("/$citySlug")({
  validateSearch: (search: Record<string, unknown>): DestinationSearchParams => ({
    checkIn: asDate(search['checkIn']),
    checkOut: asDate(search['checkOut']),
  }),
  loader: ({ params }) => {
    const picks = getDestinationPicksSync(params.citySlug);
    if (!picks) throw notFound();
    return picks;
  },
  head: ({ loaderData, params }) => {
    if (!loaderData) {
      return {
        meta: [
          { title: "Destination not found — Top3Hotels" },
          { name: "robots", content: "noindex" },
        ],
      };
    }
    const { city, budget, bestValue, luxury } = loaderData;
    const title = `The 3 best hotels in ${city.name} — Budget, Best Value, Luxury | Top3Hotels`;
    const description = `Exactly three hotels in ${city.name}, ${city.country}: ${budget.name} for budget, ${bestValue.name} for best value and ${luxury.name} for luxury. 1 city. 3 hotels. Done.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: `https://top3hotels.com/${params.citySlug}` }],
    };
  },
  notFoundComponent: DestinationNotFound,
  component: DestinationPage,
});

function DestinationPage() {
  const { city, budget, bestValue, luxury } = Route.useLoaderData();
  const { checkIn, checkOut } = Route.useSearch();
  const dates = { checkIn, checkOut };
  const hotels = [budget, bestValue, luxury];

  return (
    <div className="min-h-screen bg-background">
      <BrandHeader />

      <main className="mx-auto max-w-6xl px-5 pb-4 pt-10 sm:px-8 sm:pt-14">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ChevronLeft aria-hidden className="size-4" />
          New search
        </Link>

        <header className="mt-5">
          <p className="eyebrow">
            {city.country} · {hotels.length} hotels
          </p>
          <h1 className="mt-3 font-display text-[2.3rem] leading-[1.05] text-foreground sm:text-5xl">
            The 3 best hotels in {city.name}.
          </h1>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
            One for each way of travelling. Prices are indicative per night; add dates to refine
            them.
          </p>
        </header>

        <div className="mt-8 max-w-3xl">
          <DestinationSearch
            initialQuery={city.name}
            initialCheckIn={checkIn ?? ""}
            initialCheckOut={checkOut ?? ""}
            compact
          />
        </div>

        <section aria-label={`Hotel picks for ${city.name}`} className="mt-12">
          <div className="grid gap-6 lg:grid-cols-3">
            <HotelCard hotel={budget} city={city} dates={dates} priority />
            <HotelCard hotel={bestValue} city={city} dates={dates} emphasized />
            <HotelCard hotel={luxury} city={city} dates={dates} />
          </div>
        </section>

        <PicksMap hotels={hotels} cityName={city.name} />
        <HowWeChoose />
      </main>

      <SiteFooter />
    </div>
  );
}

function DestinationNotFound() {
  return (
    <div className="min-h-screen bg-background">
      <BrandHeader />
      <main className="mx-auto max-w-2xl px-5 pt-20 text-center sm:px-8 sm:pt-28">
        <h1 className="font-display text-4xl text-foreground">We're not in that city yet.</h1>
        <p className="mt-3 text-base text-muted-foreground">
          We're adding destinations steadily. Try another city below.
        </p>
        <div className="mt-8 text-left">
          <DestinationSearch autoFocus />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
