import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useAuth, getDefaultRouteForRole } from "../contexts/AuthContext";
import { registrationSchema } from "../lib/validators";
import {
  User,
  Mail,
  Lock,
  Phone,
  LoaderCircle,
  AlertCircle,
  Building,
  UserCheck,
  ArrowLeft,
  Eye,
  EyeOff,
  Ticket,
} from "lucide-react";

const RegisterPage = () => {
  const [showPassword, setShowPassword] = useState(false);
  const {
    user,
    register: registerUser,
    isRegistering,
    registerError,
    resetRegisterError,
  } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      role: "CUSTOMER",
    },
  });

  const selectedRole = watch("role");

  useEffect(() => {
    if (user) {
      navigate(getDefaultRouteForRole(user.role), { replace: true });
    }
  }, [user, navigate]);

  useEffect(() => {
    return () => resetRegisterError();
  }, [resetRegisterError]);

  const onSubmit = async (formData) => {
    try {
      const { user: registeredUser } = await registerUser(formData);
      navigate(getDefaultRouteForRole(registeredUser.role), { replace: true });
    } catch {
      // Handled via registerError
    }
  };

  return (
    <main className="grid min-h-screen grid-cols-1 bg-canvas-light dark:bg-canvas-dark lg:grid-cols-12">
      {/* Editorial Left Panel */}
      <div className="relative hidden overflow-hidden bg-stone-950 lg:sticky lg:top-0 lg:col-span-5 lg:flex lg:h-screen lg:flex-col lg:justify-between lg:p-10">
        <img
          src="/images/event-fallback.jpg"
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/55 to-stone-950/35"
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
          <p className="font-display text-2xl font-bold leading-snug xl:text-3xl">
            Attend extraordinary gatherings — or host your own.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-stone-300">
            Join as a customer to book events effortlessly, or sign up as a host
            to publish events, sell tickets, and manage your guest list.
          </p>
        </div>
      </div>

      {/* Right Registration Form */}
      <div className="flex flex-col justify-between px-4 py-8 sm:px-8 lg:col-span-7 lg:px-14">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 transition-colors hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Explore
          </Link>
        </div>

        <div className="mx-auto my-8 w-full max-w-lg">
          <div className="mb-6">
            <h1 className="font-display text-3xl font-extrabold text-stone-900 dark:text-stone-50">
              Create your account
            </h1>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
              Choose how you&apos;d like to use NexusEvents and get started in
              under a minute.
            </p>
          </div>

          {registerError && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/60 dark:text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{registerError.message}</span>
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            {/* High-Contrast Role Selector */}
            <fieldset>
              <legend className="field-label">Account type</legend>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  id="role-customer-btn"
                  aria-pressed={selectedRole === "CUSTOMER"}
                  onClick={() =>
                    setValue("role", "CUSTOMER", { shouldValidate: true })
                  }
                  className={`flex flex-col items-start rounded-xl border-2 p-3.5 text-left transition-all ${
                    selectedRole === "CUSTOMER"
                      ? "border-brand-600 bg-brand-50/70 text-stone-900 dark:border-brand-500 dark:bg-brand-950/40 dark:text-stone-50"
                      : "border-stone-200 bg-white text-stone-700 hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-700"
                  }`}
                >
                  <UserCheck
                    className={`h-5 w-5 ${
                      selectedRole === "CUSTOMER"
                        ? "text-brand-600 dark:text-brand-400"
                        : "text-stone-400"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="mt-2 text-sm font-bold text-stone-900 dark:text-stone-100">
                    Customer
                  </span>
                  <span className="mt-0.5 text-xs text-stone-600 dark:text-stone-400">
                    Discover &amp; book tickets
                  </span>
                </button>

                <button
                  type="button"
                  id="role-host-btn"
                  aria-pressed={selectedRole === "HOST"}
                  onClick={() =>
                    setValue("role", "HOST", { shouldValidate: true })
                  }
                  className={`flex flex-col items-start rounded-xl border-2 p-3.5 text-left transition-all ${
                    selectedRole === "HOST"
                      ? "border-brand-600 bg-brand-50/70 text-stone-900 dark:border-brand-500 dark:bg-brand-950/40 dark:text-stone-50"
                      : "border-stone-200 bg-white text-stone-700 hover:border-stone-300 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-700"
                  }`}
                >
                  <Building
                    className={`h-5 w-5 ${
                      selectedRole === "HOST"
                        ? "text-brand-600 dark:text-brand-400"
                        : "text-stone-400"
                    }`}
                    aria-hidden="true"
                  />
                  <span className="mt-2 text-sm font-bold text-stone-900 dark:text-stone-100">
                    Host
                  </span>
                  <span className="mt-0.5 text-xs text-stone-600 dark:text-stone-400">
                    Create &amp; manage events
                  </span>
                </button>
              </div>
            </fieldset>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-firstName" className="field-label">
                  First name
                </label>
                <input
                  id="reg-firstName"
                  type="text"
                  autoComplete="given-name"
                  aria-invalid={Boolean(errors.firstName)}
                  aria-describedby={
                    errors.firstName ? "reg-firstName-error" : undefined
                  }
                  placeholder="Aarav"
                  {...register("firstName")}
                  className="field-input"
                />
                {errors.firstName && (
                  <p id="reg-firstName-error" className="field-error">
                    {errors.firstName.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="reg-lastName" className="field-label">
                  Last name
                </label>
                <input
                  id="reg-lastName"
                  type="text"
                  autoComplete="family-name"
                  aria-invalid={Boolean(errors.lastName)}
                  aria-describedby={
                    errors.lastName ? "reg-lastName-error" : undefined
                  }
                  placeholder="Sharma"
                  {...register("lastName")}
                  className="field-input"
                />
                {errors.lastName && (
                  <p id="reg-lastName-error" className="field-error">
                    {errors.lastName.message}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="reg-username" className="field-label">
                  Username
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
                    aria-hidden="true"
                  />
                  <input
                    id="reg-username"
                    type="text"
                    autoComplete="username"
                    aria-invalid={Boolean(errors.username)}
                    aria-describedby={
                      errors.username ? "reg-username-error" : undefined
                    }
                    placeholder="aarav_sharma"
                    {...register("username")}
                    className="field-input pl-10"
                  />
                </div>
                {errors.username && (
                  <p id="reg-username-error" className="field-error">
                    {errors.username.message}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="reg-phoneNumber" className="field-label">
                  Phone number
                </label>
                <div className="relative">
                  <Phone
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
                    aria-hidden="true"
                  />
                  <input
                    id="reg-phoneNumber"
                    type="tel"
                    autoComplete="tel"
                    aria-invalid={Boolean(errors.phoneNumber)}
                    aria-describedby={
                      errors.phoneNumber ? "reg-phoneNumber-error" : undefined
                    }
                    placeholder="+1 555 234 5678"
                    {...register("phoneNumber")}
                    className="field-input pl-10"
                  />
                </div>
                {errors.phoneNumber && (
                  <p id="reg-phoneNumber-error" className="field-error">
                    {errors.phoneNumber.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="field-label">
                Email address
              </label>
              <div className="relative">
                <Mail
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
                  aria-hidden="true"
                />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? "reg-email-error" : undefined}
                  placeholder="you@example.com"
                  {...register("email")}
                  className="field-input pl-10"
                />
              </div>
              {errors.email && (
                <p id="reg-email-error" className="field-error">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="reg-password" className="field-label">
                Password
              </label>
              <div className="relative">
                <Lock
                  className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
                  aria-hidden="true"
                />
                <input
                  id="reg-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? "reg-password-error" : "reg-password-hint"
                  }
                  placeholder="At least 8 characters with letters & numbers"
                  {...register("password")}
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
              {errors.password ? (
                <p id="reg-password-error" className="field-error">
                  {errors.password.message}
                </p>
              ) : (
                <p
                  id="reg-password-hint"
                  className="mt-1 text-xs text-stone-500 dark:text-stone-400"
                >
                  Use at least 8 characters including a letter and a number.
                </p>
              )}
            </div>

            <button
              type="submit"
              id="register-submit-btn"
              disabled={isRegistering}
              className="btn-primary mt-2 w-full py-3"
            >
              {isRegistering ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                `Create ${selectedRole === "HOST" ? "Host" : "Customer"} account`
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-stone-600 dark:text-stone-400">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-brand-600 hover:underline dark:text-brand-400"
            >
              Sign in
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

export default RegisterPage;
