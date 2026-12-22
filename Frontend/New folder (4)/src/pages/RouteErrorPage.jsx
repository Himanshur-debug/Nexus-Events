import React from "react";
import { Link, useRouteError } from "react-router-dom";
import { AlertTriangle, RefreshCw, Home } from "lucide-react";

const RouteErrorPage = () => {
  const error = useRouteError();

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas-light px-4 dark:bg-canvas-dark">
      <div className="surface-card max-w-md p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/70 dark:text-rose-400">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <h1 className="mt-5 font-display text-2xl font-extrabold text-stone-900 dark:text-stone-50">
          Something went wrong
        </h1>
        <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
          {error?.statusText ||
            error?.message ||
            "An unexpected application error occurred."}
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="btn-secondary"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Reload
          </button>
          <Link to="/" className="btn-primary">
            <Home className="h-4 w-4" aria-hidden="true" />
            Home
          </Link>
        </div>
      </div>
    </main>
  );
};

export default RouteErrorPage;
