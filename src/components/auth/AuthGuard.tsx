import { useEffect, useState, type ReactNode } from "react";

import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { usePathname, useRootNavigationState, useRouter } from "expo-router";

import { useAuth } from "../../providers/AuthProvider";

import { useStudentVerification } from "../../providers/StudentVerificationProvider";

import { hasPendingPasswordRecovery } from "../../utils/password-recovery";

import { COLORS } from "../../constants/colors";

type AuthGuardProps = {
  children: ReactNode;
};

const PROTECTED_ROUTES = [
  "/login-success",
  "/student-identity",
  "/upload-ktm",
  "/verification-status",
  "/home",
  "/explore",
  "/add-item",
  "/activity",
  "/profile",
];


function isProtectedRoute(
  pathname: string,
): boolean {
  return (
    PROTECTED_ROUTES.includes(pathname) ||
    pathname.startsWith("/item/") ||
    pathname.startsWith("/borrowing/") ||
    pathname === "/reports" ||
    pathname.startsWith("/reports/") ||
    pathname === "/review" ||
    pathname.startsWith("/review/")
  );
}


const GUEST_ROUTES = [
  "/",
  "/onboarding",
  "/login",
  "/register",
  "/forgot-password",
  "/verify-reset-otp",
  "/reset-password",
];

const SUBMISSION_ROUTES = ["/student-identity", "/upload-ktm"];

export default function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();
  const navigationState = useRootNavigationState();

  const { session, isLoading, signOut } = useAuth();

  const {
    status,
    isLoading: verificationLoading,
    error: verificationError,
    refreshVerification,
  } = useStudentVerification();

  const [checking, setChecking] = useState(true);

  const [guardError, setGuardError] = useState<string | null>(null);

  const [retryCount, setRetryCount] = useState(0);

  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (isLoading || !navigationState?.key) {
      return;
    }

    let cancelled = false;
    let redirecting = false;

    async function checkNavigation() {
      setChecking(true);
      setGuardError(null);

      try {
        // 1. Periksa password recovery terlebih dahulu.
        const pendingRecovery = await hasPendingPasswordRecovery();

        if (cancelled) return;

        if (pendingRecovery && session) {
          if (pathname === "/verify-reset-otp") {
            return;
          }

          // Reset Password Screen akan memeriksa
          // validitas session recovery.
          if (pathname !== "/reset-password") {
            redirecting = true;
            router.replace("/reset-password");
          }

          return;
        }

        // 2. Pengguna belum login.
        if (!session) {
          if (
            isProtectedRoute(pathname) ||
            pathname === "/reset-password"
          ) {
            redirecting = true;
            router.replace("/login");
          }

          return;
        }

        // 3. Pastikan email sudah terverifikasi.
        if (!session.user.email_confirmed_at) {
          setGuardError(
            "Email akun belum terverifikasi. Silakan masuk kembali.",
          );

          return;
        }

        // 4. Tunggu pemeriksaan status mahasiswa.
        if (verificationLoading) {
          redirecting = true;
          return;
        }

        // 5. Jangan memberikan akses jika status
        // mahasiswa belum berhasil diketahui.
        if (verificationError || status === null) {
          setGuardError(
            verificationError ?? "Status verifikasi belum dapat diperiksa.",
          );

          return;
        }

        // 6. Mahasiswa sudah terverifikasi.
        if (status === "verified") {
          if (
            GUEST_ROUTES.includes(pathname) ||
            SUBMISSION_ROUTES.includes(pathname) ||
            pathname === "/verification-status" ||
            pathname === "/verify-email" ||
            pathname === "/email-verified" ||
            pathname === "/login-success"
          ) {
            redirecting = true;
            router.replace("/home");
          }

          return;
        }

        // 7. Mahasiswa belum pernah mengajukan.
        if (status === "unverified") {
          if (
            !SUBMISSION_ROUTES.includes(pathname) &&
            pathname !== "/verification-status"
          ) {
            redirecting = true;
            router.replace("/student-identity");
          }

          return;
        }

        // 8. Pengajuan sedang diperiksa.
        if (status === "pending") {
          if (pathname !== "/verification-status") {
            redirecting = true;
            router.replace("/verification-status");
          }

          return;
        }

        // 9. Pengajuan ditolak.
        // Tetap izinkan proses pengajuan ulang.
        if (status === "rejected") {
          if (
            pathname !== "/verification-status" &&
            !SUBMISSION_ROUTES.includes(pathname)
          ) {
            redirecting = true;
            router.replace("/verification-status");
          }

          return;
        }
      } catch (error) {
        if (!cancelled) {
          setGuardError(
            error instanceof Error
              ? error.message
              : "Gagal memeriksa akses akun.",
          );
        }
      } finally {
        if (!cancelled && !redirecting) {
          setChecking(false);
        }
      }
    }

    void checkNavigation();

    return () => {
      cancelled = true;
    };
  }, [
    session,
    isLoading,
    pathname,
    navigationState?.key,
    router,
    status,
    verificationLoading,
    verificationError,
    retryCount,
  ]);

  async function handleRetry() {
    setGuardError(null);
    setChecking(true);

    await refreshVerification();

    setRetryCount((previous) => previous + 1);
  }

  async function handleLogout() {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      await signOut();

      setGuardError(null);

      router.replace("/login");
    } catch {
      setGuardError("Gagal keluar dari akun. Silakan coba lagi.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <View style={styles.container}>
      {children}

      {guardError && !isLoading ? (
        <View style={styles.loadingOverlay}>
          <Text style={styles.errorTitle}>Pemeriksaan akun gagal</Text>

          <Text style={styles.errorDescription}>{guardError}</Text>

          <Pressable
            style={styles.retryButton}
            onPress={handleRetry}
            disabled={loggingOut}
          >
            <Text style={styles.retryButtonText}>Coba Lagi</Text>
          </Pressable>

          <Pressable
            style={styles.logoutButton}
            onPress={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? (
              <ActivityIndicator color={COLORS.primary} />
            ) : (
              <Text style={styles.logoutButtonText}>Keluar dari akun</Text>
            )}
          </Pressable>
        </View>
      ) : (
        (isLoading || checking) && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        )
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
    paddingHorizontal: 24,
    zIndex: 100,
    elevation: 100,
  },

  errorTitle: {
    fontFamily: "PlusJakartaSans_800ExtraBold",
    fontSize: 22,
    color: "#192D24",
    textAlign: "center",
    marginBottom: 12,
  },

  errorDescription: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 14,
    lineHeight: 22,
    color: "#64748B",
    textAlign: "center",
    marginBottom: 24,
  },

  retryButton: {
    width: "100%",
    minHeight: 54,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },

  retryButtonText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 14,
    color: "#FFFFFF",
  },

  logoutButton: {
    width: "100%",
    minHeight: 54,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 12,
  },

  logoutButtonText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 14,
    color: COLORS.primary,
  },
});
