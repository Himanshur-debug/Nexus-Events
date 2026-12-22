import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth, getDefaultRouteForRole } from "../contexts/AuthContext";
import {
  Mail,
  Lock,
  LoaderCircle,
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Ticket,
} from "lucide-react";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const { user, login, isLoggingIn, loginError, resetLoginError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fromPath = location.state?.from?.pathname;

  // Redirect if already authenticated on initial mount
  useEffect(() => {
    if (user) {
      const target =
        fromPath && fromPath !== "/login" && fromPath !== "/register"
          ? fromPath
          : getDefaultRouteForRole(user.role);
      navigate(target, { replace: true });
    }
  }, [user, fromPath, navigate]);

  useEffect(() => {
    return () => resetLoginError();
  }, [resetLoginError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const { user: loggedInUser } = await login({
        email: email.trim(),
        password,
      });
      const destination =
        fromPath && fromPath !== "/login" && fromPath !== "/register"
          ? fromPath
          : getDefaultRouteForRole(loggedInUser.role);
      navigate(destination, { replace: true });
    } catch {
      // Handled via loginError state
    }
  };

  return (
    <main className="grid min-h-screen grid-cols-1 bg-canvas-light dark:bg-canvas-dark lg:grid-cols-2">
      {/* Editorial Left Panel */}
      <div className="relative hidden overflow-hidden bg-stone-950 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <img
          src="/images/hero-stage.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/50 to-stone-950/40"
        />
        <div className="relative">
          <Link to="/" className="inline-flex items-center gap-2.5 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Ticket className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="font-display text-xl font-extrabold tracking-tight">
              NexusEvents
            </span>
          </Link>
        </div>

        <div className="relative max-w-md text-stone-100">
          <p className="font-display text-3xl font-bold leading-tight">
            Unforgettable nights start with a single ticket.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-stone-300">
            Access your digital passes, manage hosted experiences, and discover
            what is happening next in your city.
          </p>
        </div>
      </div>

      {/* Right Auth Form */}
      <div className="flex flex-col justify-between px-4 py-8 sm:px-8 lg:px-14">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Explore
          </Link>
        </div>

        <div className="mx-auto my-8 w-full max-w-md">
          <div className="mb-8">
            <h1 className="font-display text-3xl font-extrabold text-stone-900 dark:text-stone-50">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
              Sign in with your email to access your tickets or host studio.
            </p>
          </div>

          {loginError && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{loginError.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="login-email" className="field-label">
                Email address
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
                  aria-hidden="true"
                />
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="field-input pl-10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-password" className="field-label">
                Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
                  aria-hidden="true"
                />
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="field-input pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-stone-400 hover:text-stone-600 dark:hover:text-stone-200"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              id="login-submit-btn"
              disabled={isLoggingIn}
              className="btn-primary w-full py-3"
            >
              {isLoggingIn ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-stone-600 dark:text-stone-400">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              Create one
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-stone-400 lg:text-left">
          &copy; {new Date().getFullYear()} NexusEvents
        </p>
      </div>
    </main>
  );
};

export default LoginPage;
