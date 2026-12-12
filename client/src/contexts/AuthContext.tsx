import {
  createContext,
  useCallback,
  useContext,
  type ReactNode,
  type SetStateAction,
  useEffect,
  useRef,
  useState,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ApiError, AUTH_SESSION_EXPIRED_EVENT } from "../api/clientApi";
import { getSession } from "../features/auth/auth.api";

interface AuthContextType {
  isAuthenticated: boolean;
  setIsAuthenticated: React.Dispatch<SetStateAction<boolean>>;
  isAuthLoading: boolean;
  sessionCheckError: string | null;
  checkSession: () => Promise<void>;
  clearSession: () => void;
  sessionExpired: boolean;
  setSessionExpired: React.Dispatch<SetStateAction<boolean>>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [isAuthenticated, setAuthenticated] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [sessionCheckError, setSessionCheckError] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const sessionCheckId = useRef(0);

  const setIsAuthenticated: React.Dispatch<SetStateAction<boolean>> = useCallback((value) => {
    sessionCheckId.current += 1;
    setAuthenticated(value);
    setIsAuthLoading(false);
    setSessionCheckError(null);
  }, []);

  const loadSession = useCallback(() => {
    const checkId = ++sessionCheckId.current;

    return getSession()
      .then(
        () => {
          if (checkId === sessionCheckId.current) setAuthenticated(true);
        },
        (error: unknown) => {
          if (checkId !== sessionCheckId.current) return;

          setAuthenticated(false);
          if (!(error instanceof ApiError && error.status === 401)) {
            setSessionCheckError(
              error instanceof Error ? error.message : "Unable to verify your session.",
            );
          }
        },
      )
      .finally(() => {
        if (checkId === sessionCheckId.current) setIsAuthLoading(false);
      });
  }, []);

  const checkSession = useCallback(() => {
    setIsAuthLoading(true);
    setSessionCheckError(null);
    return loadSession();
  }, [loadSession]);

  useEffect(() => {
    void loadSession();
  }, [loadSession]);

  const clearSession = useCallback(() => {
    sessionCheckId.current += 1;
    queryClient.clear();
    setAuthenticated(false);
    setIsAuthLoading(false);
    setSessionCheckError(null);
  }, [queryClient]);

  useEffect(() => {
    function handleSessionExpired() {
      if (!isAuthenticated) return;

      clearSession();
      setSessionExpired(true);
    }

    window.addEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => window.removeEventListener(AUTH_SESSION_EXPIRED_EVENT, handleSessionExpired);
  }, [clearSession, isAuthenticated]);

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        setIsAuthenticated,
        isAuthLoading,
        sessionCheckError,
        checkSession,
        clearSession,
        sessionExpired,
        setSessionExpired,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

const useAuthContext = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuthContext must be used inside AuthProvider");
  }

  return context;
};

export default useAuthContext;
