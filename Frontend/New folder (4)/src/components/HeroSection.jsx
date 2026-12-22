import React from "react";
import { Search, X, ArrowDown } from "lucide-react";

const HeroSection = ({
  searchQuery = "",
  onSearchChange,
  totalEventsCount = 0,
}) => {
  const handleSubmit = (e) => {
    e.preventDefault();
    const target = document.getElementById("upcoming-events-section");
    if (target) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative overflow-hidden bg-stone-950 text-white">
      {/* Editorial stage background photograph */}
      <div className="absolute inset-0">
        <img
          src="/images/hero-stage.jpg"
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-center opacity-50"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/65 to-stone-950/35"
        />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8 lg:py-32">
        <div className="max-w-3xl">
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-stone-50 sm:text-5xl lg:text-6xl leading-[1.08]">
            Find the rooms worth being in.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-stone-300 sm:text-lg">
            Discover intimate concerts, design summits, hands-on workshops, and
            local cultural gatherings — reserve your spot in seconds.
          </p>

          {/* Live Functional Search Bar */}
          <form
            onSubmit={handleSubmit}
            role="search"
            aria-label="Search upcoming events"
            className="mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <label htmlFor="hero-event-search" className="sr-only">
                Search events, cities, or venues
              </label>
              <Search
                className="pointer-events-none absolute left-4 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-stone-500"
                aria-hidden="true"
              />
              <input
                id="hero-event-search"
                type="text"
                inputMode="search"
                value={searchQuery}
                onChange={(e) => onSearchChange?.(e.target.value)}
                placeholder="Search events, cities, or venues..."
                className="w-full rounded-2xl border border-white/15 bg-white/95 py-3.5 pl-12 pr-10 text-sm font-medium text-stone-900 placeholder:text-stone-500 shadow-elevated backdrop-blur-md transition-all focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/40"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange?.("")}
                  aria-label="Clear search query"
                  className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-lg p-1 text-stone-400 transition-colors hover:bg-stone-100 hover:text-stone-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <button
              type="submit"
              id="hero-search-submit"
              className="btn-primary h-[50px] shrink-0 rounded-2xl px-7 text-sm font-semibold shadow-elevated"
            >
              Browse Events
            </button>
          </form>

          {/* Subtle factual footer cue */}
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-stone-300/90">
            <span>
              {totalEventsCount > 0
                ? `${totalEventsCount} live ${totalEventsCount === 1 ? "experience" : "experiences"} available now`
                : "Instant digital ticket delivery"}
            </span>
            <span aria-hidden="true" className="text-stone-600">
              •
            </span>
            <span>Free &amp; paid events</span>
            <span aria-hidden="true" className="hidden text-stone-600 sm:inline">
              •
            </span>
            <a
              href="#upcoming-events-section"
              className="inline-flex items-center gap-1 text-stone-200 underline-offset-4 transition-colors hover:text-white hover:underline"
            >
              Jump to schedule
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
