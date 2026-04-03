import { Navigate } from "react-router-dom";

function ProtectedRoutes({ role, children }) {
  const user = JSON.parse(localStorage.getItem("user"));

  // If no user, redirect to login
  if (!user) return <Navigate to="/login" />;

  // Normalize roles
  const userRole = user.role?.trim().toLowerCase();
  const allowedRole = role?.trim().toLowerCase();

  if (userRole !== allowedRole) {
    // Role doesn't match
    return <Navigate to="/login" />;
  }

  // Role matches, render children
  return children;
}

export default ProtectedRoutes;