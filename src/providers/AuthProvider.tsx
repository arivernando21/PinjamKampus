import { clearStudentIdentityDraft } from "../utils/student-verification-draft";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import type { Session } from "@supabase/supabase-js";
import { AppState, Platform } from "react-native";

import { supabase } from "../lib/supabase";
import { authService } from "../services/auth.service";
import type { AuthContextType } from "../types/auth";

import {
  clearPasswordRecovery,
  hasPendingPasswordRecovery,
} from "../utils/password-recovery";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<Session | null>(null);

  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    let initialized = false;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      if (mounted && initialized) {
        setSession(currentSession);
      }
    });

    async function initializeAuth() {
      try {
        const pendingRecovery = await hasPendingPasswordRecovery();

        let currentSession = await authService.getSession();

        if (pendingRecovery) {
          if (currentSession) {
            await authService.logout();
          }

          await clearPasswordRecovery();

          currentSession = null;
        }

        if (mounted) {
          initialized = true;
          setSession(currentSession);
        }
      } catch {
        if (mounted) {
          initialized = true;
          setSession(null);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    void initializeAuth();

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (Platform.OS === "web") {
      return;
    }

    if (AppState.currentState === "active") {
      supabase.auth.startAutoRefresh();
    }

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        supabase.auth.startAutoRefresh();
      } else {
        supabase.auth.stopAutoRefresh();
      }
    });

    return () => {
      subscription.remove();
      supabase.auth.stopAutoRefresh();
    };
  }, []);

  async function signOut() {
    await authService.logout();
    await clearPasswordRecovery();
    clearStudentIdentityDraft();
  }

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        isLoading,
        isAuthenticated: !!session,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth harus digunakan di dalam AuthProvider.");
  }

  return context;
}
