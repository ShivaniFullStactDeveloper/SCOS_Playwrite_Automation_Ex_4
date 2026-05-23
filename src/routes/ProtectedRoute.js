import React, { useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";

export default function ProtectedRoute({ children }) {
  const location = useLocation();

  // COMMON AUTH DATA
  const user = JSON.parse(localStorage.getItem("user"));
  const preToken = localStorage.getItem("preToken");
  const selectedInstitute = JSON.parse(
    localStorage.getItem("selectedInstitute")
  );
  const selectedRole = JSON.parse(localStorage.getItem("selectedRole"));
  const token = localStorage.getItem("token");

  // BACK & FORWARD BUTTON LOCK (UNCHANGED)
  useEffect(() => {
    const disableBack = () => {
      window.history.go(1);
    };

    window.history.pushState(null, "", window.location.href);
    window.addEventListener("popstate", disableBack);

    return () => {
      window.removeEventListener("popstate", disableBack);
    };
  }, []);

  // ROUTE-WISE REFRESH / ACCESS CHECK
  // Institutes page
  if (location.pathname === "/institutes") {
    if (!user || !preToken) {
      return <Navigate to="/" replace />;
    }
  }

  // Roles page
  if (location.pathname === "/roles") {
    if (!user || !selectedInstitute) {
      return <Navigate to="/" replace />;
    }
  }

  // Dashboard page
  if (location.pathname === "/dashboard") {
    if (!user || !selectedInstitute || !selectedRole || !token) {
      return <Navigate to="/" replace />;
    }
  }

  return children;
}