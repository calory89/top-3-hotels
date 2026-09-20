import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  beforeLoad: ({ location }) => {
    throw redirect({
      href: "/top3hotels.html" + location.searchStr + (location.hash ? "#" + location.hash.replace(/^#/, "") : ""),
      reloadDocument: true,
      replace: true,
      statusCode: 302,
    });
  },
  component: () => null,
});
