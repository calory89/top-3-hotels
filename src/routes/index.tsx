import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Top3Hotels — 1 city. 3 hotels. Done." }, { name: "description", content: "Compare three hotel picks in 1,000 cities. Reference prices and dated guest ratings." }] }),
  component: HomePage,
});
function HomePage() {
  useEffect(() => {
    window.location.replace("/top3hotels.html" + window.location.search + window.location.hash);
  }, []);
  return <main style={{fontFamily:"system-ui",padding:"3rem"}}><h1>Top3Hotels</h1><p>1 city. 3 hotels. Done.</p><a href="/top3hotels.html">Open Top3Hotels</a></main>;
}
