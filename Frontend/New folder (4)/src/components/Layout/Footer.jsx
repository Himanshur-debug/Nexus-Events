import React from "react";
import { Link } from "react-router-dom";
import { Ticket } from "lucide-react";

const Footer = () => {
  return (
    <footer className="mt-20 border-t border-stone-200/80 bg-surface-light dark:border-stone-800 dark:bg-surface-dark">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-white">
                <Ticket className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="font-display text-lg font-extrabold tracking-tight text-stone-900 dark:text-stone-50">
                Nexus<span className="text-brand-600 dark:text-brand-400">Events</span>
              </span>
            </Link>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-stone-600 dark:text-stone-400">
              Curated live concerts, design forums, workshops, and community
              gatherings — built for effortless discovery and hosting.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-2 md:justify-items-end">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-900 dark:text-stone-100">
                Explore
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-stone-600 dark:text-stone-400">
                <li>
                  <Link
                    to="/"
                    className="transition-colors hover:text-brand-600 dark:hover:text-brand-400"
                  >
                    Upcoming Events
                  </Link>
                </li>
                <li>
                  <Link
                    to="/register"
                    className="transition-colors hover:text-brand-600 dark:hover:text-brand-400"
                  >
                    Become a Host
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-900 dark:text-stone-100">
                Account
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-stone-600 dark:text-stone-400">
                <li>
                  <Link
                    to="/login"
                    className="transition-colors hover:text-brand-600 dark:hover:text-brand-400"
                  >
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link
                    to="/register"
                    className="transition-colors hover:text-brand-600 dark:hover:text-brand-400"
                  >
                    Create Account
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-stone-200/80 pt-6 text-xs text-stone-500 dark:border-stone-800 dark:text-stone-400 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} NexusEvents. All rights reserved.</p>
          <p>Crafted for live experiences everywhere.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;