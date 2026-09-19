import { Link } from "@tanstack/react-router";

export function BrandHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:h-16 sm:px-8">
        <Link
          to="/"
          className="brand-mark text-[0.9rem] text-foreground transition-opacity hover:opacity-70 sm:text-base"
          aria-label="Top3Hotels home"
        >
          Top3Hotels
        </Link>
        <p className="hidden text-sm text-muted-foreground sm:block">1 city. 3 hotels. Done.</p>
      </div>
    </header>
  );
}
