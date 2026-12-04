import { useCallback, useState } from "react";

import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from "react-native";

import { useFocusEffect, useRouter } from "expo-router";

import { SafeAreaView } from "react-native-safe-area-context";

import {
    ArrowRight,
    CircleX,
    Clock,
    Info,
    LogOut,
    RefreshCw,
    Shield,
    ShieldCheck,
} from "lucide-react-native";

import Logo from "../components/branding/Logo";

import { useAuth } from "../providers/AuthProvider";

import { studentVerificationService } from "../services/student-verification.service";

import type {
    StudentVerification,
    VerificationStatus,
} from "../types/student-verification";

import { clearStudentIdentityDraft } from "../utils/student-verification-draft";

const PRIMARY = "#167D57";
const BACKGROUND = "#F5F8F1";
const TEXT = "#172B22";
const MUTED = "#64748B";
const BORDER = "#DCE5DC";

const STATUS_CONFIG = {
  unverified: {
    title: "Identitas Belum Terverifikasi",
    description:
      "Lengkapi identitas mahasiswa dan unggah foto KTM untuk mengajukan verifikasi.",
    label: "Belum terverifikasi",
    color: "#64748B",
    background: "#E7ECE7",
    buttonText: "Ajukan Verifikasi",
    note: "Verifikasi identitas diperlukan untuk mengakses fitur peminjaman.",
    Icon: Shield,
  },

  pending: {
    title: "Verifikasi Sedang Diproses",
    description:
      "Pengajuan identitas mahasiswa kamu sedang diperiksa. Kami akan memperbarui status setelah pemeriksaan selesai.",
    label: "Menunggu pemeriksaan",
    color: "#B7791F",
    background: "#FFF1CC",
    buttonText: "Periksa Status",
    note: "Kamu belum dapat mengakses fitur peminjaman hingga identitas terverifikasi.",
    Icon: Clock,
  },

  verified: {
    title: "Identitas Terverifikasi!",
    description:
      "Selamat! Identitas mahasiswa kamu telah berhasil diverifikasi. Kamu siap bergabung dengan komunitas PinjamKampus.",
    label: "Terverifikasi",
    color: PRIMARY,
    background: "#DDF4A5",
    buttonText: "Masuk ke PinjamKampus",
    note: "Kamu telah memenuhi persyaratan verifikasi identitas mahasiswa.",
    Icon: ShieldCheck,
  },

  rejected: {
    title: "Verifikasi Belum Berhasil",
    description:
      "Pengajuan identitas kamu belum memenuhi persyaratan. Silakan perbaiki data dan ajukan kembali.",
    label: "Ditolak",
    color: "#B91C1C",
    background: "#FEE2E2",
    buttonText: "Ajukan Ulang",
    note: "Silakan periksa kembali data dan dokumen yang kamu kirimkan.",
    Icon: CircleX,
  },
};

export default function VerificationStatusScreen() {
  const router = useRouter();

  const { user, isLoading, isAuthenticated, signOut } = useAuth();

  const userId = user?.id;

  const [result, setResult] = useState<{
    userId: string;
    verification: StudentVerification | null;
  } | null>(null);

  const [loadingVerification, setLoadingVerification] = useState(true);

  const [loggingOut, setLoggingOut] = useState(false);

  const [fetchError, setFetchError] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);

  const verification =
    result?.userId === userId ? (result?.verification ?? null) : null;

  const status: VerificationStatus = verification?.status ?? "unverified";

  const config = STATUS_CONFIG[status];
  const StatusIcon = config.Icon;

  useFocusEffect(
    useCallback(() => {
      let active = true;

      if (!userId || isLoading || !isAuthenticated) {
        return;
      }

      async function loadVerification() {
        try {
          setLoadingVerification(true);
          setFetchError("");

          const data = await studentVerificationService.getLatestVerification();

          if (!active || !userId) return;

          if (data && data.user_id !== userId) {
            throw new Error("Invalid verification owner");
          }

          setResult({
            userId,
            verification: data ?? null,
          });
        } catch {
          if (active) {
            setFetchError(
              "Gagal mengambil status verifikasi. Periksa koneksi internet dan coba lagi.",
            );
          }
        } finally {
          if (active) {
            setLoadingVerification(false);
          }
        }
      }

      void loadVerification();

      return () => {
        active = false;
      };
    }, [userId, isLoading, isAuthenticated, refreshKey]),
  );

  function refreshVerification() {
    setLoadingVerification(true);
    setRefreshKey((previous) => previous + 1);
  }

  async function handleLogout() {
    if (loggingOut) return;

    try {
      setLoggingOut(true);
      setErrorMessage("");

      await signOut();

      clearStudentIdentityDraft();

      router.replace("/login");
    } catch {
      setErrorMessage("Gagal keluar. Silakan coba lagi.");
    } finally {
      setLoggingOut(false);
    }
  }

  function handleMainAction() {
    if (loadingVerification || loggingOut || fetchError) {
      return;
    }

    if (status === "pending") {
      refreshVerification();
      return;
    }

    if (status === "verified") {
      // Halaman sementara sebelum Home Screen dibuat.
      router.replace("/login-success");
      return;
    }

    if (status === "rejected" || status === "unverified") {
      clearStudentIdentityDraft();

      router.replace("/student-identity");
    }
  }

  function formatDate(value: string) {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "-";
    }

    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={PRIMARY} />
      </SafeAreaView>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <SafeAreaView style={styles.centered}>
        <Text style={styles.title}>Kamu belum masuk</Text>

        <Pressable
          style={styles.mainButton}
          onPress={() => router.replace("/login")}
        >
          <Text style={styles.mainButtonText}>Ke halaman masuk</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  if (loadingVerification) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={PRIMARY} />

        <Text style={styles.description}>Memeriksa status verifikasi...</Text>
      </SafeAreaView>
    );
  }

  if (fetchError || result?.userId !== userId) {
    return (
      <SafeAreaView style={styles.centered}>
        <CircleX size={48} color="#B91C1C" />

        <Text style={styles.title}>Status belum tersedia</Text>

        <Text style={styles.description}>
          {fetchError || "Status verifikasi belum berhasil dimuat."}
        </Text>

        <Pressable
          style={styles.mainButton}
          disabled={loggingOut}
          onPress={refreshVerification}
        >
          <RefreshCw size={20} color="#FFFFFF" />

          <Text style={styles.mainButtonText}>Coba Lagi</Text>
        </Pressable>

        <Pressable
          style={styles.logoutButton}
          disabled={loggingOut}
          onPress={handleLogout}
        >
          {loggingOut ? (
            <ActivityIndicator color={MUTED} />
          ) : (
            <Text style={styles.logoutText}>Keluar dari akun</Text>
          )}
        </Pressable>

        {errorMessage !== "" && (
          <Text style={styles.errorText}>{errorMessage}</Text>
        )}
      </SafeAreaView>
    );
  }

  const detailFields = verification
    ? [
        {
          label: "Nama mahasiswa",
          value: verification.full_name,
        },
        {
          label: "Nomor Induk Mahasiswa",
          value: verification.nim,
        },
        {
          label: "Universitas",
          value: verification.university,
        },
        {
          label: "Fakultas",
          value: verification.faculty,
        },
        {
          label: "Program studi",
          value: verification.study_program,
        },
        {
          label: "Tanggal pengajuan",
          value: formatDate(verification.created_at),
        },
      ]
    : [];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.logoContainer}>
          <Logo size="small" />
        </View>

        <View
          style={[
            styles.iconContainer,
            {
              backgroundColor: config.background,
            },
          ]}
        >
          <StatusIcon size={60} color={config.color} strokeWidth={1.8} />
        </View>

        <Text style={styles.title}>{config.title}</Text>

        <Text style={styles.description}>{config.description}</Text>

        {verification && (
          <View style={styles.detailCard}>
            <Text style={styles.cardTitle}>Detail pengajuan</Text>

            {detailFields.map((field) => (
              <View key={field.label}>
                <View style={styles.divider} />

                <Text style={styles.label}>{field.label}</Text>

                <Text style={styles.value}>{field.value}</Text>
              </View>
            ))}

            <View style={styles.divider} />

            <Text style={styles.label}>Status verifikasi</Text>

            <View style={styles.statusRow}>
              <StatusIcon size={18} color={config.color} />

              <Text style={[styles.statusText, { color: config.color }]}>
                {config.label}
              </Text>
            </View>
          </View>
        )}

        <View
          style={[
            styles.infoBox,
            {
              backgroundColor: config.background,
            },
          ]}
        >
          <Info size={22} color={config.color} />

          <View style={styles.infoContent}>
            {status === "rejected" && (
              <Text style={[styles.infoTitle, { color: config.color }]}>
                Alasan penolakan
              </Text>
            )}

            <Text style={[styles.infoText, { color: config.color }]}>
              {status === "rejected"
                ? verification?.rejection_reason || config.note
                : config.note}
            </Text>
          </View>
        </View>

        {errorMessage !== "" && (
          <Text style={styles.errorText}>{errorMessage}</Text>
        )}

        <Pressable
          accessibilityRole="button"
          disabled={loggingOut || loadingVerification}
          onPress={handleMainAction}
          style={({ pressed }) => [
            styles.mainButton,
            (pressed || loggingOut) && styles.pressedButton,
          ]}
        >
          {status === "pending" ? (
            <RefreshCw size={20} color="#FFFFFF" />
          ) : (
            <ArrowRight size={20} color="#FFFFFF" />
          )}

          <Text style={styles.mainButtonText}>{config.buttonText}</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          disabled={loggingOut}
          onPress={handleLogout}
          style={({ pressed }) => [
            styles.logoutButton,
            (pressed || loggingOut) && styles.pressedButton,
          ]}
        >
          {loggingOut ? (
            <ActivityIndicator color={MUTED} />
          ) : (
            <>
              <LogOut size={19} color={MUTED} />

              <Text style={styles.logoutText}>Keluar dari akun</Text>
            </>
          )}
        </Pressable>

        <Text style={styles.footer}>PinjamKampus — Student Verification</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },

  centered: {
    flex: 1,
    backgroundColor: BACKGROUND,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    gap: 20,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
    alignItems: "center",
  },

  logoContainer: {
    alignItems: "center",
    marginBottom: 28,
  },

  iconContainer: {
    width: 116,
    height: 116,
    borderRadius: 58,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },

  title: {
    fontSize: 26,
    lineHeight: 35,
    color: TEXT,
    textAlign: "center",
    fontFamily: "PlusJakartaSans_800ExtraBold",
  },

  description: {
    fontSize: 13,
    lineHeight: 22,
    color: MUTED,
    textAlign: "center",
    fontFamily: "PlusJakartaSans_400Regular",
    marginTop: 12,
    marginBottom: 26,
  },

  detailCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 18,
    padding: 18,
  },

  cardTitle: {
    fontSize: 15,
    color: TEXT,
    fontFamily: "PlusJakartaSans_700Bold",
  },

  divider: {
    height: 1,
    backgroundColor: "#E7EEE7",
    marginVertical: 12,
  },

  label: {
    fontSize: 12,
    color: MUTED,
    fontFamily: "PlusJakartaSans_400Regular",
    marginBottom: 5,
  },

  value: {
    fontSize: 14,
    color: TEXT,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },

  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  statusText: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_700Bold",
  },

  infoBox: {
    width: "100%",
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 14,
    borderRadius: 14,
    gap: 12,
    marginTop: 20,
    marginBottom: 24,
  },

  infoContent: {
    flex: 1,
    gap: 5,
  },

  infoTitle: {
    fontSize: 13,
    fontFamily: "PlusJakartaSans_700Bold",
  },

  infoText: {
    fontSize: 12,
    lineHeight: 19,
    fontFamily: "PlusJakartaSans_500Medium",
  },

  mainButton: {
    width: "100%",
    minHeight: 56,
    borderRadius: 14,
    backgroundColor: PRIMARY,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  mainButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontFamily: "PlusJakartaSans_700Bold",
  },

  logoutButton: {
    width: "100%",
    minHeight: 54,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 12,
  },

  logoutText: {
    fontSize: 13,
    color: MUTED,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },

  pressedButton: {
    opacity: 0.65,
  },

  errorText: {
    color: "#B91C1C",
    fontSize: 12,
    marginBottom: 12,
    fontFamily: "PlusJakartaSans_500Medium",
  },

  footer: {
    fontSize: 11,
    color: MUTED,
    textAlign: "center",
    fontFamily: "PlusJakartaSans_400Regular",
    marginTop: 24,
  },
});
