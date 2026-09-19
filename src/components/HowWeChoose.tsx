const CRITERIA = [
  {
    title: "Review quality",
    body: "We start from a high guest-score floor and prefer hotels rated 9.0 and above.",
  },
  {
    title: "Price relative to market",
    body: "Rates are judged against what comparable hotels in the same city actually charge.",
  },
  {
    title: "Central location",
    body: "Walkability to the places you came for counts as much as the room itself.",
  },
  {
    title: "Review volume",
    body: "A great score backed by thousands of stays beats a great score backed by twelve.",
  },
  {
    title: "Hotel quality",
    body: "Star class, rooms and facilities decide which hotel earns the luxury slot.",
  },
];

export function HowWeChoose() {
  return (
    <section aria-labelledby="how-we-choose" className="mt-16">
      <h2 id="how-we-choose" className="font-display text-2xl text-foreground">
        How we choose
      </h2>
      <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
        Every destination is narrowed to three hotels using the same five signals. No sponsored
        placements decide the order.
      </p>

      <ul className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
        {CRITERIA.map((criterion, index) => (
          <li key={criterion.title} className="border-t border-border pt-4">
            <span className="eyebrow">{String(index + 1).padStart(2, "0")}</span>
            <h3 className="mt-1.5 text-base font-semibold text-foreground">{criterion.title}</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{criterion.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
