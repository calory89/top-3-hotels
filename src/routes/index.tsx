import { Link, createFileRoute } from "@tanstack/react-router";

import { BrandHeader } from "@/components/BrandHeader";
import { DestinationSearch } from "@/components/DestinationSearch";
import { HowWeChoose } from "@/components/HowWeChoose";
import { SiteFooter } from "@/components/SiteFooter";
import { FEATURED_CITY_SLUGS } from "@/data/cities";
import { getCityBySlugSync } from "@/services/hotelService";

const TITLE = "Top3Hotels — Find your hotel in 10 seconds";
const DESCRIPTION =
  "1 city. 3 hotels. Done. Search a destination and get exactly three hotel recommendations: Budget, Best Value and Luxury.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  const featured = FEATURED_CITY_SLUGS.map(getCityBySlugSync).filter(
    (city): city is NonNullable<typeof city> => Boolean(city),
  );

  return (
    <div className="min-h-screen bg-background">
      <BrandHeader />

      <main>
        <section className="mx-auto max-w-3xl px-5 pb-4 pt-16 text-center sm:px-8 sm:pt-24">
          <p className="eyebrow rise-in">1 city. 3 hotels. Done.</p>
          <h1 className="rise-in mt-5 font-display text-[2.6rem] leading-[1.05] text-foreground sm:text-6xl">
            Find your hotel in 10&nbsp;seconds.
          </h1>
          <p className="rise-in mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            No endless lists, no filters. We narrow every destination down to three hotels worth
            your money — and tell you why.
          </p>

          <div className="rise-in mt-9 text-left">
            <DestinationSearch />
          </div>
        </section>

        <section aria-labelledby="popular" className="mx-auto max-w-3xl px-5 pt-10 sm:px-8">
          <h2 id="popular" className="eyebrow text-center">
            Popular right now
          </h2>
          <ul className="mt-4 flex flex-wrap justify-center gap-2">
            {featured.map((city) => (
              <li key={city.id}>
                <Link
                  to="/$citySlug"
                  params={{ citySlug: city.slug }}
                  className="inline-flex items-center rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-card-hover"
                >
                  {city.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto mt-20 max-w-5xl px-5 sm:px-8">
          <div className="grid gap-x-10 gap-y-8 sm:grid-cols-3">
            {[
              {
                label: "Budget",
                body: "The best hotel you can get affordably — never simply the cheapest room.",
              },
              {
                label: "Best Value",
                body: "The strongest balance of reviews, price and location in the city.",
              },
              {
                label: "Luxury",
                body: "A genuinely premium stay, chosen to avoid paying for the name alone.",
              },
            ].map((item) => (
              <div key={item.label} className="border-t border-border pt-5">
                <h3 className="font-display text-2xl text-foreground">{item.label}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <HowWeChoose />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
