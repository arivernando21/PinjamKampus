import { useState } from "react";

import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  ArrowLeft,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react-native";

import Logo from "../components/branding/Logo";
import { authService } from "../services/auth.service";
import { isValidEmail } from "../utils/validation";

const PRIMARY = "#167D57";
const BACKGROUND = "#F7F9F3";
const TEXT = "#192D24";
const MUTED = "#64748B";
const BORDER = "#D6E1D7";

const FONT_REGULAR = "PlusJakartaSans_400Regular";
const FONT_MEDIUM = "PlusJakartaSans_500Medium";
const FONT_SEMIBOLD = "PlusJakartaSans_600SemiBold";
const FONT_BOLD = "PlusJakartaSans_700Bold";
const FONT_EXTRABOLD = "PlusJakartaSans_800ExtraBold";

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function validateForm(): boolean {
    if (!isValidEmail(email.trim())) {
      setErrorMessage("Masukkan alamat email yang valid.");
      return false;
    }

    if (!password) {
      setErrorMessage("Kata sandi tidak boleh kosong.");
      return false;
    }

    return true;
  }

  async function handleLogin() {
    if (loading) return;

    setErrorMessage("");

    if (!validateForm()) return;

    try {
      setLoading(true);

      const data = await authService.login({
        email: email.trim().toLowerCase(),
        password,
      });

      if (!data.session || !data.user) {
        setErrorMessage("Session login tidak berhasil dibuat.");
        return;
      }

      router.replace("/login-success");
    } catch (error: unknown) {
      const authError = error as {
        code?: string;
        message?: string;
      };

      switch (authError?.code) {
        case "invalid_credentials":
          setErrorMessage("Email atau kata sandi tidak sesuai.");
          break;

        case "email_not_confirmed":
          setErrorMessage("Email kamu belum diverifikasi.");

          Alert.alert(
            "Verifikasi email",
            "Email kamu belum terverifikasi. Lanjutkan verifikasi akun?",
            [
              {
                text: "Batal",
                style: "cancel",
              },
              {
                text: "Verifikasi",
                onPress: () =>
                  router.push({
                    pathname: "/verify-email",
                    params: {
                      email: email.trim().toLowerCase(),
                    },
                  }),
              },
            ],
          );
          break;

        case "over_request_rate_limit":
          setErrorMessage("Terlalu banyak percobaan. Coba lagi nanti.");
          break;

        default:
          setErrorMessage("Tidak dapat masuk. Periksa koneksi dan coba lagi.");
      }
    } finally {
      setLoading(false);
    }
  }

  function handleForgotPassword() {
    router.push('/forgot-password');
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            style={styles.backButton}
            accessibilityRole="button"
            accessibilityLabel="Kembali"
            disabled={loading}
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace("/");
              }
            }}
          >
            <ArrowLeft size={24} color={PRIMARY} />
          </Pressable>

          <View style={styles.branding}>
            <Logo size="small" />
          </View>

          <Text style={styles.title}>Halo, teman kampus!</Text>

          <Text style={styles.subtitle}>
            Masuk untuk melanjutkan perjalanan berbagi dan hemat bersama teman
            kampusmu.
          </Text>

          <View style={styles.form}>
            <Text style={styles.label}>Email mahasiswa</Text>

            <View style={styles.inputContainer}>
              <Mail size={20} color={MUTED} />

              <TextInput
                style={styles.input}
                placeholder="nama@email.com"
                placeholderTextColor={MUTED}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                editable={!loading}
                accessibilityLabel="Email mahasiswa"
              />
            </View>

            <Text style={styles.label}>Kata sandi</Text>

            <View style={styles.inputContainer}>
              <LockKeyhole size={20} color={MUTED} />

              <TextInput
                style={styles.input}
                placeholder="Masukkan kata sandi"
                placeholderTextColor={MUTED}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="current-password"
                editable={!loading}
                accessibilityLabel="Kata sandi"
              />

              <Pressable
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={
                  showPassword
                    ? "Sembunyikan kata sandi"
                    : "Tampilkan kata sandi"
                }
                onPress={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff size={20} color={MUTED} />
                ) : (
                  <Eye size={20} color={MUTED} />
                )}
              </Pressable>
            </View>

            <Pressable
              style={styles.forgotButton}
              disabled={loading}
              onPress={handleForgotPassword}
            >
              <Text style={styles.forgotText}>Lupa kata sandi?</Text>
            </Pressable>

            {errorMessage !== "" && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{errorMessage}</Text>
              </View>
            )}

            <Pressable
              style={[styles.submitButton, loading && styles.buttonDisabled]}
              disabled={loading}
              accessibilityRole="button"
              onPress={handleLogin}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>Masuk</Text>
              )}
            </Pressable>

            <View style={styles.dividerRow}>
              <View style={styles.divider} />

              <Text style={styles.dividerText}>Baru di PinjamKampus?</Text>

              <View style={styles.divider} />
            </View>

            <Pressable
              style={styles.registerButton}
              disabled={loading}
              accessibilityRole="button"
              onPress={() => router.push("/register")}
            >
              <Text style={styles.registerText}>Buat akun baru</Text>
            </Pressable>

            <View style={styles.securityBox}>
              <ShieldCheck size={24} color={PRIMARY} />

              <Text style={styles.securityText}>
                Komunitas kampus yang aman dan terpercaya.
              </Text>
            </View>

            <Text style={styles.footer}>Temukan. Pinjam. Berbagi.</Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },

  flex: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 32,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#E3F1E8",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },

  branding: {
    alignItems: "flex-start",
    marginBottom: 24,
  },

  title: {
    fontFamily: FONT_EXTRABOLD,
    fontSize: 30,
    lineHeight: 40,
    letterSpacing: -1,
    color: TEXT,
  },

  subtitle: {
    fontFamily: FONT_REGULAR,
    fontSize: 14,
    lineHeight: 23,
    color: MUTED,
    marginTop: 8,
    marginBottom: 28,
  },

  form: {
    width: "100%",
  },

  label: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 13,
    color: TEXT,
    marginBottom: 8,
  },

  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 14,
    minHeight: 54,
    paddingHorizontal: 14,
    gap: 12,
    marginBottom: 18,
  },

  input: {
    flex: 1,
    fontFamily: FONT_REGULAR,
    fontSize: 14,
    color: TEXT,
    paddingVertical: 14,
  },

  forgotButton: {
    alignSelf: "flex-end",
    marginTop: -4,
    marginBottom: 24,
  },

  forgotText: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 13,
    color: PRIMARY,
  },

  errorBox: {
    backgroundColor: "#FEE2E2",
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },

  errorText: {
    fontFamily: FONT_MEDIUM,
    fontSize: 12,
    lineHeight: 19,
    color: "#B91C1C",
  },

  submitButton: {
    backgroundColor: PRIMARY,
    borderRadius: 14,
    minHeight: 54,
    justifyContent: "center",
    alignItems: "center",
  },

  buttonDisabled: {
    opacity: 0.65,
  },

  submitText: {
    fontFamily: FONT_BOLD,
    fontSize: 15,
    color: "#FFFFFF",
  },

  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginVertical: 24,
  },

  divider: {
    flex: 1,
    height: 1,
    backgroundColor: BORDER,
  },

  dividerText: {
    fontFamily: FONT_REGULAR,
    fontSize: 12,
    color: MUTED,
  },

  registerButton: {
    borderWidth: 1.5,
    borderColor: PRIMARY,
    borderRadius: 14,
    minHeight: 54,
    justifyContent: "center",
    alignItems: "center",
  },

  registerText: {
    fontFamily: FONT_BOLD,
    fontSize: 14,
    color: PRIMARY,
  },

  securityBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 14,
    backgroundColor: "#E7F0E5",
    marginTop: 24,
  },

  securityText: {
    flex: 1,
    fontFamily: FONT_MEDIUM,
    fontSize: 12,
    lineHeight: 19,
    color: PRIMARY,
  },

  footer: {
    fontFamily: FONT_MEDIUM,
    fontSize: 12,
    color: MUTED,
    textAlign: "center",
    marginTop: 28,
  },
});
