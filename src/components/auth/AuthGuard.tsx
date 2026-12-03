import { useEffect, useState, type ReactNode } from "react";

import { ActivityIndicator, StyleSheet, View } from "react-native";

import { usePathname, useRootNavigationState, useRouter } from "expo-router";

import { useAuth } from "../../providers/AuthProvider";

import {
    hasPendingPasswordRecovery,
    isPasswordRecoveryValid,
} from "../../utils/password-recovery";

import { COLORS } from "../../constants/colors";

type AuthGuardProps = {
  children: ReactNode;
};

const PROTECTED_ROUTES = ["/login-success"];

const GUEST_ROUTES = [
  "/",
  "/onboarding",
  "/login",
  "/register",
  "/forgot-password",
];

export default function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const navigationState = useRootNavigationState();

  const { session, isLoading } = useAuth();

  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (isLoading || !navigationState?.key) {
      return;
    }

    let cancelled = false;

    async function checkNavigation() {
      setChecking(true);

      try {
        const pendingRecovery = await hasPendingPasswordRecovery();

        if (cancelled) return;

        if (pendingRecovery && session) {
          const validRecovery = isPasswordRecoveryValid(
            session.user.id,
            session.access_token,
          );

          if (pathname === "/verify-reset-otp") {
            // Tunggu proses verifikasi selesai.
            return;
          }

          if (validRecovery) {
            if (pathname !== "/reset-password") {
              router.replace("/reset-password");
            }

            return;
          }

          // Jangan membuka halaman akun menggunakan
          // session pemulihan yang tidak valid.
          if (pathname !== "/reset-password") {
            router.replace("/reset-password");
          }

          return;
        }

        if (!session) {
          if (
            PROTECTED_ROUTES.includes(pathname) ||
            pathname === "/reset-password"
          ) {
            router.replace("/login");
          }

          return;
        }

        if (GUEST_ROUTES.includes(pathname)) {
          router.replace("/login-success");
        }
      } catch {
        if (!cancelled) {
          router.replace("/login");
        }
      } finally {
        if (!cancelled) {
          setChecking(false);
        }
      }
    }

    void checkNavigation();

    return () => {
      cancelled = true;
    };
  }, [session, isLoading, pathname, navigationState?.key, router]);

  return (
    <View style={styles.container}>
      {children}

      {(isLoading || checking) && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  loadingOverlay: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
    elevation: 100,
  },
});