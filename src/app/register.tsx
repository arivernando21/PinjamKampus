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

import { SafeAreaView } from "react-native-safe-area-context";

import { useRouter } from "expo-router";

import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
} from "lucide-react-native";

import Logo from "../components/branding/Logo";

import { supabase } from "../lib/supabase";

import {
  getPasswordRequirements,
  getPasswordStrength,
  isValidEmail,
  isValidPassword,
} from "../utils/validation";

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

export default function RegisterScreen() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const requirements = getPasswordRequirements(password);
  const strength = getPasswordStrength(password);

  const passwordRules = [
    {
      label: "Minimal 8 karakter",
      valid: requirements.minLength,
    },
    {
      label: "Memiliki huruf kapital",
      valid: requirements.hasUppercase,
    },
    {
      label: "Memiliki huruf kecil",
      valid: requirements.hasLowercase,
    },
    {
      label: "Memiliki angka",
      valid: requirements.hasNumber,
    },
  ];

  function validateForm(): boolean {
    if (fullName.trim().length < 3) {
      setErrorMessage("Nama lengkap minimal 3 karakter.");
      return false;
    }

    if (!isValidEmail(email)) {
      setErrorMessage("Masukkan alamat email yang valid.");
      return false;
    }

    if (!isValidPassword(password)) {
      setErrorMessage("Kata sandi belum memenuhi ketentuan.");
      return false;
    }

    if (password !== confirmPassword) {
      setErrorMessage("Konfirmasi kata sandi tidak sesuai.");
      return false;
    }

    if (!agreed) {
      setErrorMessage("Setujui ketentuan pengujian terlebih dahulu.");
      return false;
    }

    return true;
  }

  async function handleRegister() {
    if (loading) return;

    setErrorMessage("");

    if (!validateForm()) return;

    try {
      setLoading(true);

      const { data, error } = await supabase.auth.signUp({
        email: email.trim().toLowerCase(),
        password,
        options: {
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (error) {
        if (error.code === "over_email_send_rate_limit") {
          setErrorMessage("Terlalu banyak permintaan email. Coba lagi nanti.");
        } else if (error.code === "weak_password") {
          setErrorMessage("Kata sandi belum memenuhi ketentuan keamanan.");
        } else if (error.code === "user_already_exists") {
          setErrorMessage("Email sudah terdaftar. Silakan masuk.");
        } else {
          setErrorMessage("Registrasi gagal: " + error.message);
        }

        return;
      }

      if (data.session) {
        await supabase.auth.signOut();

        Alert.alert(
          "Periksa konfigurasi",
          "Akun menghasilkan session tanpa konfirmasi email. Pastikan Confirm email aktif di Supabase.",
        );

        return;
      }

      router.push({
        pathname: "/verify-email",
        params: {
          email: email.trim().toLowerCase(),
        },
      });
    } catch {
      setErrorMessage("Terjadi kesalahan koneksi. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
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
            accessibilityLabel="Kembali"
            accessibilityRole="button"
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

          <Text style={styles.title}>Gabung teman kampus.</Text>

          <Text style={styles.subtitle}>
            Mulai perjalanan berbagi dan hemat bersama teman kampusmu.
          </Text>

          <View style={styles.form}>
            <Text style={styles.label}>Nama lengkap</Text>

            <View style={styles.inputContainer}>
              <UserRound size={20} color={MUTED} />

              <TextInput
                style={styles.input}
                placeholder="Nama lengkap kamu"
                placeholderTextColor={MUTED}
                value={fullName}
                onChangeText={setFullName}
                autoCapitalize="words"
                editable={!loading}
                accessibilityLabel="Nama lengkap"
              />
            </View>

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
                editable={!loading}
                accessibilityLabel="Email mahasiswa"
              />
            </View>

            <Text style={styles.label}>Kata sandi</Text>

            <View style={styles.inputContainer}>
              <LockKeyhole size={20} color={MUTED} />

              <TextInput
                style={styles.input}
                placeholder="Minimal 8 karakter"
                placeholderTextColor={MUTED}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
                accessibilityLabel="Kata sandi"
              />

              <Pressable
                hitSlop={10}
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

            {password.length > 0 && (
              <View style={styles.strengthContainer}>
                <View style={styles.strengthBars}>
                  {[1, 2, 3, 4].map((item) => (
                    <View
                      key={item}
                      style={[
                        styles.strengthBar,
                        {
                          backgroundColor:
                            item <= strength.score ? strength.color : BORDER,
                        },
                      ]}
                    />
                  ))}
                </View>

                <Text style={[styles.strengthLabel, { color: strength.color }]}>
                  {strength.label}
                </Text>
              </View>
            )}

            <Text style={styles.label}>Konfirmasi kata sandi</Text>

            <View style={styles.inputContainer}>
              <LockKeyhole size={20} color={MUTED} />

              <TextInput
                style={styles.input}
                placeholder="Ulangi kata sandi"
                placeholderTextColor={MUTED}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
                accessibilityLabel="Konfirmasi kata sandi"
              />

              <Pressable
                hitSlop={10}
                accessibilityLabel={
                  showConfirmPassword
                    ? "Sembunyikan konfirmasi kata sandi"
                    : "Tampilkan konfirmasi kata sandi"
                }
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? (
                  <EyeOff size={20} color={MUTED} />
                ) : (
                  <Eye size={20} color={MUTED} />
                )}
              </Pressable>
            </View>

            <View style={styles.requirementsBox}>
              <Text style={styles.requirementsTitle}>Ketentuan kata sandi</Text>

              {passwordRules.map((rule) => (
                <View key={rule.label} style={styles.requirementRow}>
                  {rule.valid ? (
                    <CheckCircle2 size={16} color={PRIMARY} />
                  ) : (
                    <Circle size={16} color={MUTED} />
                  )}

                  <Text
                    style={[
                      styles.requirementText,
                      rule.valid && { color: PRIMARY },
                    ]}
                  >
                    {rule.label}
                  </Text>
                </View>
              ))}
            </View>

            <Pressable
              style={styles.agreementRow}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: agreed }}
              disabled={loading}
              onPress={() => setAgreed(!agreed)}
            >
              <View style={[styles.checkbox, agreed && styles.checkboxActive]}>
                {agreed && <Check size={16} color="#FFFFFF" />}
              </View>

              <Text style={styles.agreementText}>
                Saya memahami bahwa akun ini digunakan untuk pengujian
                PinjamKampus.
              </Text>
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
              onPress={handleRegister}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>Buat akun</Text>
              )}
            </Pressable>

            <View style={styles.loginRow}>
              <Text style={styles.loginText}>Sudah punya akun?</Text>

              <Pressable
                disabled={loading}
                onPress={() => router.replace("/login")}
              >
                <Text style={styles.loginLink}>Masuk</Text>
              </Pressable>
            </View>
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
    color: TEXT,
    letterSpacing: -1,
  },

  subtitle: {
    fontFamily: FONT_REGULAR,
    fontSize: 14,
    lineHeight: 23,
    color: MUTED,
    marginTop: 8,
    marginBottom: 24,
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

  strengthContainer: {
    marginTop: -8,
    marginBottom: 16,
  },

  strengthBars: {
    flexDirection: "row",
    gap: 5,
  },

  strengthBar: {
    flex: 1,
    height: 4,
    borderRadius: 4,
  },

  strengthLabel: {
    fontFamily: FONT_MEDIUM,
    fontSize: 11,
    marginTop: 5,
  },

  requirementsBox: {
    backgroundColor: "#E7F0E5",
    borderRadius: 14,
    padding: 14,
    gap: 8,
    marginBottom: 20,
  },

  requirementsTitle: {
    fontFamily: FONT_SEMIBOLD,
    fontSize: 13,
    color: TEXT,
    marginBottom: 4,
  },

  requirementRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  requirementText: {
    fontFamily: FONT_REGULAR,
    fontSize: 12,
    color: MUTED,
  },

  agreementRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
  },

  checkbox: {
    width: 22,
    height: 22,
    borderWidth: 1.5,
    borderColor: PRIMARY,
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
  },

  checkboxActive: {
    backgroundColor: PRIMARY,
  },

  agreementText: {
    flex: 1,
    fontFamily: FONT_REGULAR,
    fontSize: 12,
    lineHeight: 19,
    color: MUTED,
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
    alignItems: "center",
    justifyContent: "center",
  },

  buttonDisabled: {
    opacity: 0.65,
  },

  submitText: {
    fontFamily: FONT_BOLD,
    fontSize: 15,
    color: "#FFFFFF",
  },

  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
    marginTop: 24,
  },

  loginText: {
    fontFamily: FONT_REGULAR,
    fontSize: 13,
    color: MUTED,
  },

  loginLink: {
    fontFamily: FONT_BOLD,
    fontSize: 13,
    color: PRIMARY,
  },
});
