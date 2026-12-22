import React from "react";
import { Link } from "react-router-dom";
import { Compass, ArrowLeft } from "lucide-react";

const NotFoundPage = () => {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center justify-center px-4 py-24 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-950/60 dark:text-brand-400">
        <Compass className="h-8 w-8" />
      </div>
      <p className="mt-6 font-mono text-sm font-semibold text-brand-600 dark:text-brand-400">
        404
      </p>
      <h1 className="mt-2 font-display text-3xl font-extrabold text-stone-900 dark:text-stone-50">
        Page not found
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
        The event or page you are looking for may have moved or no longer
        exists.
      </p>
      <Link to="/" className="btn-primary mt-8">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Explore
      </Link>
    </div>
  );
};

export default NotFoundPage;
