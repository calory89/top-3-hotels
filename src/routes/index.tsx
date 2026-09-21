import { createFileRoute } from "@tanstack/react-router";

// The complete standalone homepage is served by src/server.ts at this URL.
export const Route = createFileRoute("/")({ component: () => null });
