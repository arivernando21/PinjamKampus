import { useState } from "react";
import { useStudentVerification } from "../providers/StudentVerificationProvider";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import { CheckCircle2, GraduationCap, LogOut } from "lucide-react-native";

import Logo from "../components/branding/Logo";
import { useAuth } from "../providers/AuthProvider";

const PRIMARY = "#167D57";
const BACKGROUND = "#F7F9F3";
const TEXT = "#192D24";
const MUTED = "#64748B";

export default function LoginSuccessScreen() {
  const router = useRouter();

  const { user, isLoading, isAuthenticated, signOut } = useAuth();

  const {
    verification,
    isVerified,
    isLoading: verificationLoading,
  } = useStudentVerification();

  const [loggingOut, setLoggingOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLogout() {
    if (loggingOut) return;

    try {
      setLoggingOut(true);
      setErrorMessage("");

      await signOut();

      router.replace("/login");
    } catch {
      setErrorMessage("Gagal keluar. Silakan coba lagi.");
    } finally {
      setLoggingOut(false);
    }
  }

  if (isLoading || verificationLoading) {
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
          style={styles.button}
          onPress={() => router.replace("/login")}
        >
          <Text style={styles.buttonText}>Ke halaman masuk</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  const fullName =
    verification?.full_name ??
    (typeof user.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "Teman kampus");

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Logo size="small" />

        <View style={styles.iconContainer}>
          <CheckCircle2 size={64} color={PRIMARY} />
        </View>

        <Text style={styles.title}>Login berhasil!</Text>

        <Text style={styles.subtitle}>Selamat datang kembali, {fullName}.</Text>

        <View style={styles.accountCard}>
          <Text style={styles.label}>Nama pengguna</Text>

          <Text style={styles.value}>{fullName}</Text>

          <View style={styles.divider} />

          <Text style={styles.label}>Alamat email</Text>

          <Text style={styles.value}>{user.email}</Text>

          <View style={styles.divider} />

          <Text style={styles.label}>Status email</Text>

          <Text style={styles.status}>
            {user.email_confirmed_at ? "Terverifikasi" : "Belum terverifikasi"}
          </Text>

          <View style={styles.divider} />

          <Text style={styles.label}>Authentication session</Text>

          <Text style={styles.status}>Aktif</Text>

          <View style={styles.divider} />

          <Text style={styles.label}>
            Status mahasiswa
          </Text>

          <Text style={styles.status}>
            {isVerified ? "Terverifikasi" : "Belum terverifikasi"}
          </Text>
        </View>

        <View style={styles.infoBox}>
          <GraduationCap size={24} color={PRIMARY} />

          <Text style={styles.infoText}>
            {isVerified
              ? "Identitas mahasiswa kamu telah terverifikasi. Kamu siap menggunakan fitur utama PinjamKampus."
              : "Identitas mahasiswa kamu belum terverifikasi."}
          </Text>
        </View>

        {errorMessage !== "" && (
          <Text style={styles.errorText}>{errorMessage}</Text>
        )}

        <Pressable
          style={[styles.button, loggingOut && { opacity: 0.65 }]}
          disabled={loggingOut}
          onPress={handleLogout}
        >
          {loggingOut ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <LogOut size={20} color="#FFFFFF" />

              <Text style={styles.buttonText}>Keluar dari akun</Text>
            </>
          )}
        </Pressable>

        <Text style={styles.footer}>
          PinjamKampus — Berbagi Lebih Mudah
        </Text>
      </View>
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
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 24,
    alignItems: "center",
    justifyContent: "center",
  },

  iconContainer: {
    width: 116,
    height: 116,
    borderRadius: 58,
    backgroundColor: "#DDF4A5",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 28,
    marginBottom: 20,
  },

  title: {
    fontFamily: "PlusJakartaSans_800ExtraBold",
    fontSize: 28,
    color: TEXT,
    textAlign: "center",
  },

  subtitle: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 14,
    color: MUTED,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 24,
  },

  accountCard: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#D6E1D7",
    borderRadius: 18,
    padding: 18,
  },

  label: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 12,
    color: MUTED,
    marginBottom: 5,
  },

  value: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 14,
    color: TEXT,
  },

  status: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 14,
    color: PRIMARY,
  },

  divider: {
    height: 1,
    backgroundColor: "#E7EEE7",
    marginVertical: 12,
  },

  infoBox: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E7F0E5",
    borderRadius: 14,
    padding: 14,
    gap: 12,
    marginVertical: 20,
  },

  infoText: {
    flex: 1,
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 12,
    lineHeight: 19,
    color: PRIMARY,
  },

  errorText: {
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 12,
    color: "#B91C1C",
    marginBottom: 12,
  },

  button: {
    width: "100%",
    minHeight: 54,
    backgroundColor: PRIMARY,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  verificationButton: {
    width: "100%",
    minHeight: 54,
    backgroundColor: PRIMARY,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginBottom: 12,
  },

  buttonText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 14,
    color: "#FFFFFF",
  },

  footer: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 11,
    color: MUTED,
    marginTop: 20,
    textAlign: "center",
  },
});
