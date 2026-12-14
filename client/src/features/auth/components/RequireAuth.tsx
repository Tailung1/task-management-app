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
    return (
      <div role="status" className="p-6 text-center">
        <p className="text-gray-800 dark:text-gray-100">Checking your session…</p>
        <p className="mx-auto mt-2 max-w-md text-sm text-gray-600 dark:text-gray-300">
          Our server runs on Render’s free tier and may sleep after a period of
          inactivity. It can take a little longer to wake up—thanks for your
          patience.
        </p>
      </div>
    );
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
