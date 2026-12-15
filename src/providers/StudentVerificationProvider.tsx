
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { AppState } from "react-native";

import { useAuth } from "./AuthProvider";

import {
  studentVerificationService,
} from "../services/student-verification.service";

import {
  hasPendingPasswordRecovery,
} from "../utils/password-recovery";

import type {
  StudentVerification,
  VerificationStatus,
} from "../types/student-verification";

type StudentVerificationContextType = {
  verification: StudentVerification | null;
  status: VerificationStatus | null;
  isVerified: boolean;
  isLoading: boolean;
  error: string | null;
  refreshVerification: () => Promise<void>;
};

type VerificationState = {
  userId: string | null;
  verification: StudentVerification | null;
  status: VerificationStatus | null;
  isLoading: boolean;
  error: string | null;
};

const INITIAL_STATE: VerificationState = {
  userId: null,
  verification: null,
  status: null,
  isLoading: false,
  error: null,
};

const StudentVerificationContext =
  createContext<StudentVerificationContextType | undefined>(
    undefined,
  );

type StudentVerificationProviderProps = {
  children: ReactNode;
};

export function StudentVerificationProvider({
  children,
}: StudentVerificationProviderProps) {
  const {
    user,
    isLoading: authLoading,
  } = useAuth();

  const userId = user?.id ?? null;

  const emailVerified = !!user?.email_confirmed_at;

  const [state, setState] =
    useState<VerificationState>(INITIAL_STATE);

  const requestIdRef = useRef(0);

  const refreshVerification = useCallback(async () => {
    const requestId = ++requestIdRef.current;

    if (authLoading) {
      return;
    }

    if (!userId || !emailVerified) {
      setState(INITIAL_STATE);
      return;
    }

    setState({
      userId,
      verification: null,
      status: null,
      isLoading: true,
      error: null,
    });

    try {
      const pendingRecovery =
        await hasPendingPasswordRecovery();

      if (requestId !== requestIdRef.current) {
        return;
      }

      if (pendingRecovery) {
        setState(INITIAL_STATE);
        return;
      }

      const result =
        await studentVerificationService
          .getLatestVerification();

      if (requestId !== requestIdRef.current) {
        return;
      }

      if (result && result.user_id !== userId) {
        throw new Error(
          "Data verifikasi tidak sesuai dengan akun aktif.",
        );
      }

      setState({
        userId,
        verification: result,
        status: result?.status ?? "unverified",
        isLoading: false,
        error: null,
      });
    } catch (error) {
      if (requestId !== requestIdRef.current) {
        return;
      }

      setState({
        userId,
        verification: null,
        status: null,
        isLoading: false,
        error:
          error instanceof Error
            ? error.message
            : "Gagal mengambil status verifikasi.",
      });
    }
  }, [userId, emailVerified, authLoading]);

  useEffect(() => {
    // Initial synchronization with the authenticated account; keep access fail-closed.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refreshVerification();

    return () => {
      requestIdRef.current += 1;
    };
  }, [refreshVerification]);

  useEffect(() => {
    if (!userId || authLoading || !emailVerified) {
      return;
    }

    const subscription = AppState.addEventListener(
      "change",
      (nextState) => {
        if (nextState === "active") {
          void refreshVerification();
        }
      },
    );

    return () => {
      subscription.remove();
    };
  }, [
    userId,
    authLoading,
    emailVerified,
    refreshVerification,
  ]);

  const currentState =
    state.userId === userId && emailVerified
      ? state
      : INITIAL_STATE;

  const isLoading =
    authLoading ||
    (!!userId &&
      emailVerified &&
      state.userId !== userId) ||
    currentState.isLoading;

  return (
    <StudentVerificationContext.Provider
      value={{
        verification: currentState.verification,
        status: currentState.status,
        isVerified:
          !isLoading &&
          currentState.status === "verified",
        isLoading,
        error: currentState.error,
        refreshVerification,
      }}
    >
      {children}
    </StudentVerificationContext.Provider>
  );
}

export function useStudentVerification() {
  const context = useContext(
    StudentVerificationContext,
  );

  if (!context) {
    throw new Error(
      "useStudentVerification harus digunakan di dalam StudentVerificationProvider.",
    );
  }

  return context;
}
