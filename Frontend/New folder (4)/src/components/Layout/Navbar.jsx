import React, { useState, useEffect } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { useTheme } from "../../contexts/ThemeContext";
import {
  Ticket,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  Plus,
  LayoutDashboard,
  ShieldCheck,
  Compass,
} from "lucide-react";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileMenuOpen]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? "bg-stone-100 text-stone-900 dark:bg-stone-800 dark:text-stone-50"
        : "text-stone-600 hover:bg-stone-100/70 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-stone-800/70 dark:hover:text-stone-50"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-stone-200/80 bg-canvas-light/85 backdrop-blur-md dark:border-stone-800/80 dark:bg-canvas-dark/85">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        {/* Brand */}
        <Link
          to="/"
          id="nav-brand-logo"
          className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
            <Ticket className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight text-stone-900 dark:text-stone-50">
            Nexus<span className="text-brand-600 dark:text-brand-400">Events</span>
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1.5 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            <Compass className="h-4 w-4" aria-hidden="true" />
            Explore
          </NavLink>

          {user?.role === "CUSTOMER" && (
            <NavLink to="/dashboard" className={navLinkClass}>
              <Ticket className="h-4 w-4" aria-hidden="true" />
              My Tickets
            </NavLink>
          )}

          {user?.role === "HOST" && (
            <>
              <NavLink to="/host/dashboard" className={navLinkClass}>
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Host Studio
              </NavLink>
              <Link
                to="/host/events/create"
                className="ml-1 inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-700"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create Event
              </Link>
            </>
          )}

          {user?.role === "ADMIN" && (
            <NavLink to="/admin/dashboard" className={navLinkClass}>
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Admin Console
            </NavLink>
          )}
        </div>

        {/* Desktop Right Controls */}
        <div className="hidden items-center gap-3 md:flex">
          <button
            type="button"
            id="theme-toggle-btn"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-stone-100"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {user ? (
            <div className="flex items-center gap-2.5 border-l border-stone-200 pl-3 dark:border-stone-800">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-200 text-xs font-bold uppercase text-stone-700 dark:bg-stone-800 dark:text-stone-200">
                  {(user.username || user.email || "U").charAt(0)}
                </div>
                <div className="leading-tight">
                  <p className="max-w-[140px] truncate text-xs font-semibold text-stone-900 dark:text-stone-100">
                    {user.username || user.email}
                  </p>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    {user.role}
                  </p>
                </div>
              </div>
              <button
                type="button"
                id="nav-logout-btn"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-700 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-stone-800 dark:text-stone-300 dark:hover:border-rose-900 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                id="nav-signin-link"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-100 hover:text-stone-900 dark:text-stone-300 dark:hover:bg-stone-800 dark:hover:text-stone-100"
              >
                Sign in
              </Link>
              <Link to="/register" id="nav-signup-link" className="btn-primary">
                Get started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-600 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle navigation menu"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-stone-200 bg-white text-stone-700 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-200"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-stone-200 bg-surface-light px-4 py-4 shadow-lg dark:border-stone-800 dark:bg-surface-dark md:hidden">
          <div className="flex flex-col gap-1.5">
            <NavLink to="/" end className={navLinkClass}>
              <Compass className="h-4 w-4" aria-hidden="true" />
              Explore Events
            </NavLink>

            {user?.role === "CUSTOMER" && (
              <NavLink to="/dashboard" className={navLinkClass}>
                <Ticket className="h-4 w-4" aria-hidden="true" />
                My Tickets
              </NavLink>
            )}

            {user?.role === "HOST" && (
              <>
                <NavLink to="/host/dashboard" className={navLinkClass}>
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  Host Studio
                </NavLink>
                <NavLink to="/host/events/create" className={navLinkClass}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Create Event
                </NavLink>
              </>
            )}

            {user?.role === "ADMIN" && (
              <NavLink to="/admin/dashboard" className={navLinkClass}>
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Admin Console
              </NavLink>
            )}
          </div>

          <div className="mt-4 border-t border-stone-200 pt-4 dark:border-stone-800">
            {user ? (
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-stone-900 dark:text-stone-100">
                    {user.email}
                  </p>
                  <p className="text-xs font-medium uppercase text-stone-500">
                    {user.role}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="btn-secondary shrink-0 py-2 text-xs"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Sign out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                <Link to="/login" className="btn-secondary text-center">
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary text-center">
                  Get started
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;