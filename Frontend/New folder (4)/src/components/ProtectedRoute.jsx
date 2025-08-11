// --- (e.g., in `src/components/ProtectedRoute.jsx`) ---
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { LoaderCircle } from "lucide-react";

/**
 * A wrapper component that protects routes requiring authentication.
 * If the user is not logged in, it redirects them to the login page.
 */
const ProtectedRoute = ({ children }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  // Show a loading spinner while the auth state is being determined
  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <LoaderCircle className="w-12 h-12 animate-spin text-indigo-600" />
      </div>
    );
  }

  // If there is no user, redirect to the login page.
  // We also pass the current location in the state, so we can redirect back after login.
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If the user is logged in, render the child components (the protected page).
  return children;
};

export default ProtectedRoute;
