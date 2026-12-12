import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";
import useAuthContext from "../../../contexts/AuthContext";

export default function RequireAuth({ children }: { children: ReactNode }) {
  const {
    isAuthenticated,
    isAuthLoading,
    sessionCheckError,
    checkSession,
    sessionExpired,
  } = useAuthContext();
  const location = useLocation();

  if (isAuthLoading) {
    return <p role="status" className="p-6 text-center">Checking your session…</p>;
  }

  if (sessionCheckError) {
    return (
      <div role="alert" className="p-6 text-center">
        <p>{sessionCheckError}</p>
        <button type="button" onClick={() => void checkSession()} className="mt-3 underline">
          Try again
        </button>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/auth/login"
        replace
        state={{ from: location, sessionExpired }}
      />
    );
  }

  return children;
}
