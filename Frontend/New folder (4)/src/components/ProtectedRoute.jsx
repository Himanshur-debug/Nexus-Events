import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth, getDefaultRouteForRole } from "../contexts/AuthContext";

/**
 * Protects routes requiring authentication and (optionally) specific user roles.
 */
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (
    Array.isArray(allowedRoles) &&
    allowedRoles.length > 0 &&
    !allowedRoles.includes(user.role)
  ) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }

  return children;
};

export default ProtectedRoute;
