import { useNavigate } from "@tanstack/react-router";
import { MapPin, Search } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";

import { searchCities } from "@/services/hotelService";
import type { City } from "@/types/domain";
import { cn } from "@/lib/utils";

interface DestinationSearchProps {
  /** Pre-fills the input, e.g. on a destination page. */
  initialQuery?: string;
  initialCheckIn?: string;
  initialCheckOut?: string;
  /** Slightly more compact presentation for in-page use. */
  compact?: boolean;
  autoFocus?: boolean;
}

const todayIso = () => new Date().toISOString().slice(0, 10);

/**
 * Destination-first search control.
 *
 * Suggestions come from the local city seed, so filtering is synchronous and
 * feels instant. Selecting a suggestion navigates immediately — there is no
 * Search button to press. Dates are optional and only refine pricing.
 */
export function DestinationSearch({
  initialQuery = "",
  initialCheckIn = "",
  initialCheckOut = "",
  compact = false,
  autoFocus = false,
}: DestinationSearchProps) {
  const navigate = useNavigate();
  const listboxId = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [checkIn, setCheckIn] = useState(initialCheckIn);
  const [checkOut, setCheckOut] = useState(initialCheckOut);

  const suggestions = useMemo(() => searchCities(query), [query]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  function goToCity(city: City) {
    setQuery(city.name);
    setOpen(false);
    navigate({
      to: "/$citySlug",
      params: { citySlug: city.slug },
      search: {
        ...(checkIn ? { checkIn } : {}),
        ...(checkOut ? { checkOut } : {}),
      },
    });
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((i) => (suggestions.length ? (i + 1) % suggestions.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((i) => (suggestions.length ? (i - 1 + suggestions.length) % suggestions.length : 0));
    } else if (event.key === "Enter") {
      const city = suggestions[activeIndex];
      if (city) {
        event.preventDefault();
        goToCity(city);
      }
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className={cn(
          "flex flex-col gap-0 overflow-hidden rounded-2xl border border-border bg-card shadow-card transition-shadow focus-within:shadow-card-hover sm:flex-row sm:items-stretch",
          compact ? "sm:h-14" : "sm:h-16",
        )}
      >
        {/* Destination */}
        <div className="relative flex min-w-0 flex-1 items-center gap-3 px-4 sm:px-5">
          <Search aria-hidden className="size-[18px] shrink-0 text-muted-foreground" />
          <div className="min-w-0 flex-1 py-3 sm:py-0">
            <label htmlFor={`${listboxId}-input`} className="eyebrow block sm:hidden">
              Destination
            </label>
            <input
              id={`${listboxId}-input`}
              value={query}
              autoFocus={autoFocus}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
                setActiveIndex(0);
              }}
              onFocus={() => setOpen(true)}
              onKeyDown={onKeyDown}
              placeholder="Where are you going?"
              autoComplete="off"
              role="combobox"
              aria-expanded={open}
              aria-controls={`${listboxId}-listbox`}
              aria-autocomplete="list"
              aria-activedescendant={
                open && suggestions[activeIndex] ? `${listboxId}-opt-${activeIndex}` : undefined
              }
              className="w-full bg-transparent text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
        </div>

        <div className="h-px w-full bg-border sm:h-auto sm:w-px" aria-hidden />

        {/* Dates — optional */}
        <div className="flex items-center gap-2 px-4 py-3 sm:w-[19rem] sm:py-0 sm:pl-5">
          <div className="flex-1">
            <label htmlFor={`${listboxId}-in`} className="eyebrow block">
              Check in
            </label>
            <input
              id={`${listboxId}-in`}
              type="date"
              value={checkIn}
              min={todayIso()}
              onChange={(e) => setCheckIn(e.target.value)}
              className="w-full bg-transparent text-sm text-foreground focus:outline-none"
            />
          </div>
          <div className="flex-1">
            <label htmlFor={`${listboxId}-out`} className="eyebrow block">
              Check out
            </label>
            <input
              id={`${listboxId}-out`}
              type="date"
              value={checkOut}
              min={checkIn || todayIso()}
              onChange={(e) => setCheckOut(e.target.value)}
              className="w-full bg-transparent text-sm text-foreground focus:outline-none"
            />
          </div>
        </div>
      </div>

      <p className="mt-3 text-center text-xs text-muted-foreground sm:text-left">
        Pick a destination and your 3 hotels appear straight away. Dates are optional.
      </p>

      {open && suggestions.length > 0 && (
        <ul
          id={`${listboxId}-listbox`}
          role="listbox"
          aria-label="Destination suggestions"
          className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-border bg-popover py-1.5 shadow-float"
        >
          {suggestions.map((city, index) => (
            <li key={city.id} role="none">
              <button
                type="button"
                id={`${listboxId}-opt-${index}`}
                role="option"
                aria-selected={index === activeIndex}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => goToCity(city)}
                className={cn(
                  "flex w-full items-center gap-3 px-4 py-2.5 text-left transition-colors",
                  index === activeIndex ? "bg-secondary" : "bg-transparent",
                )}
              >
                <MapPin aria-hidden className="size-4 shrink-0 text-accent" />
                <span className="text-sm font-medium text-foreground">{city.name}</span>
                <span className="text-sm text-muted-foreground">{city.country}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
