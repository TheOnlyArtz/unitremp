import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router";

import { supabase } from "@/lib/supabase";

type ProtectedRouteProps = {
  children: ReactNode;
};

type AuthState = {
  checked: boolean;
  isAuthenticated: boolean;
};

const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const location = useLocation();
  const [{ checked, isAuthenticated }, setAuthState] = useState<AuthState>({
    checked: false,
    isAuthenticated: false,
  });

  useEffect(() => {
    let isActive = true;

    const resolveSession = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (!isActive) {
        return;
      }
      setAuthState({
        checked: true,
        isAuthenticated: Boolean(data?.session) && !error,
      });
    };

    resolveSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isActive) {
        return;
      }
      setAuthState({
        checked: true,
        isAuthenticated: Boolean(session),
      });
    });

    return () => {
      isActive = false;
      subscription.unsubscribe();
    };
  }, []);

  const fallback = useMemo(
    () => (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500">
        טוען...
      </div>
    ),
    [],
  );

  if (!checked) {
    return fallback;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
        }}
      />
    );
  }

  return <>{children}</>;
};

export default ProtectedRoute;
