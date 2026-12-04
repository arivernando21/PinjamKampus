import { useAuth } from "../providers/AuthProvider";

import { useState } from "react";
import { saveStudentIdentityDraft } from "../utils/student-verification-draft";

import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { useRouter } from "expo-router";

import {
  PILOT_UNIVERSITY,
  type StudentIdentity,
} from "../types/student-verification";

const COLORS = {
  primary: "#167D57",
  secondary: "#DDF4A5",
  background: "#F5F8F1",
  surface: "#FFFFFF",
  text: "#172B22",
  muted: "#64748B",
  border: "#DCE5DC",
  error: "#DC2626",
};

type FieldName = "full_name" | "nim" | "faculty" | "study_program";

type FormErrors = Partial<Record<FieldName, string>>;

export default function StudentIdentityScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [form, setForm] = useState<StudentIdentity>({
    full_name: "",
    nim: "",
    university: PILOT_UNIVERSITY,
    faculty: "",
    study_program: "",
  });

  const [errors, setErrors] = useState<FormErrors>({});

  const updateField = (field: FieldName, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: undefined,
    }));
  };

  const validateForm = (): boolean => {
    const nextErrors: FormErrors = {};

    if (form.full_name.trim().length < 2) {
      nextErrors.full_name = "Masukkan nama lengkap yang valid.";
    }

    if (!/^[0-9]{14}$/.test(form.nim.trim())) {
      nextErrors.nim = "NIM harus terdiri dari tepat 14 digit angka.";
    }

    if (!form.faculty.trim()) {
      nextErrors.faculty = "Fakultas wajib diisi.";
    }

    if (!form.study_program.trim()) {
      nextErrors.study_program = "Program studi wajib diisi.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  const handleContinue = () => {
    if (!validateForm()) {
      return;
    }

    if (!user) {
      router.replace("/login");
      return;
    }

    saveStudentIdentityDraft(user.id, {
      full_name: form.full_name.trim(),
      nim: form.nim.trim(),
      university: PILOT_UNIVERSITY,
      faculty: form.faculty.trim(),
      study_program: form.study_program.trim(),
    });

    router.push("/upload-ktm");
  };


  const renderField = (
    label: string,
    field: FieldName,
    placeholder: string,
    maxLength: number,
  ) => (
    <View style={styles.fieldContainer}>
      <Text style={styles.label}>{label}</Text>

      <TextInput
        style={[
          styles.input,
          errors[field] && styles.inputError,
        ]}
        value={form[field]}
        placeholder={placeholder}
        placeholderTextColor={COLORS.muted}
        onChangeText={(value) =>
          updateField(
            field,
            field === "nim"
              ? value.replace(/[^0-9]/g, "").slice(0, 14)
              : value,
          )
        }
        keyboardType={
          field === "nim" ? "number-pad" : "default"
        }
        autoCapitalize={
          field === "nim" ? "none" : "words"
        }
        autoCorrect={false}
        maxLength={field === "nim" ? 14 : maxLength}
      />

      {field === "nim" && (
        <Text
          style={{
            fontFamily: "PlusJakartaSans_400Regular",
            fontSize: 11,
            color:
              form.nim.length === 14
                ? COLORS.primary
                : COLORS.muted,
            textAlign: "right",
            marginTop: 4,
          }}
        >
          {form.nim.length}/14 digit
        </Text>
      )}

      {errors[field] ? (
        <Text style={styles.errorText}>
          {errors[field]}
        </Text>
      ) : null}
    </View>
  );


  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.header}>
            <Pressable
              style={styles.backButton}
              accessibilityRole="button"
              accessibilityLabel="Kembali"
              onPress={() => router.back()}
            >
              <Text style={styles.backText}>←</Text>
            </Pressable>

            <Text style={styles.stepText}>Langkah 1 dari 2</Text>
          </View>

          <View style={styles.progressContainer}>
            <View style={styles.progressActive} />
            <View style={styles.progressInactive} />
          </View>

          <View style={styles.iconContainer}>
            <Text style={styles.identityIcon}>🎓</Text>
          </View>

          <Text style={styles.title}>Verifikasi Identitas Mahasiswa</Text>

          <Text style={styles.description}>
            Lengkapi identitas mahasiswa untuk bergabung dengan komunitas
            PinjamKampus yang aman dan terpercaya.
          </Text>

          <View style={styles.form}>
            {renderField(
              "Nama lengkap",
              "full_name",
              "Sesuai kartu tanda mahasiswa",
              100,
            )}

            {renderField(
              "Nomor Induk Mahasiswa (NIM)",
              "nim",
              "Masukkan 14 digit NIM",
              14,
            )}

            <View style={styles.fieldContainer}>
              <Text style={styles.label}>Universitas</Text>

              <View style={styles.disabledInput}>
                <Text style={styles.universityText}>{form.university}</Text>

                <Text style={styles.lockIcon}>🔒</Text>
              </View>

              <Text style={styles.helperText}>
                Kampus yang tersedia pada versi awal PinjamKampus.
              </Text>
            </View>

            {renderField("Fakultas", "faculty", "Masukkan fakultas", 100)}

            {renderField(
              "Program studi",
              "study_program",
              "Masukkan program studi",
              100,
            )}
          </View>

          <View style={styles.securityBox}>
            <Text style={styles.securityIcon}>🛡</Text>

            <Text style={styles.securityText}>
              Data identitas kamu digunakan untuk keperluan verifikasi dan tidak
              ditampilkan kepada mahasiswa lain.
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={handleContinue}
            style={({ pressed }) => [
              styles.continueButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Text style={styles.continueText}>Lanjutkan</Text>

            <Text style={styles.arrowText}>→</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 32,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  backText: {
    fontSize: 24,
    color: COLORS.text,
  },
  stepText: {
    fontSize: 12,
    color: COLORS.primary,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  progressContainer: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 24,
  },
  progressActive: {
    flex: 1,
    height: 5,
    borderRadius: 8,
    backgroundColor: COLORS.primary,
  },
  progressInactive: {
    flex: 1,
    height: 5,
    borderRadius: 8,
    backgroundColor: COLORS.border,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: COLORS.secondary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  identityIcon: {
    fontSize: 30,
  },
  title: {
    fontSize: 26,
    lineHeight: 35,
    color: COLORS.text,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    marginBottom: 10,
  },
  description: {
    fontSize: 13,
    lineHeight: 21,
    color: COLORS.muted,
    fontFamily: "PlusJakartaSans_400Regular",
  },
  form: {
    marginTop: 26,
    gap: 18,
  },
  fieldContainer: {
    gap: 8,
  },
  label: {
    fontSize: 13,
    color: COLORS.text,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },
  input: {
    minHeight: 54,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: COLORS.surface,
    fontSize: 13,
    color: COLORS.text,
    fontFamily: "PlusJakartaSans_400Regular",
  },
  inputError: {
    borderColor: COLORS.error,
  },
  errorText: {
    fontSize: 11,
    color: COLORS.error,
    fontFamily: "PlusJakartaSans_500Medium",
  },
  disabledInput: {
    minHeight: 54,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    backgroundColor: "#E8EDE5",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  universityText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.text,
    fontFamily: "PlusJakartaSans_500Medium",
  },
  lockIcon: {
    fontSize: 14,
  },
  helperText: {
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.muted,
    fontFamily: "PlusJakartaSans_400Regular",
  },
  securityBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#E5F2E9",
    marginTop: 24,
  },
  securityIcon: {
    fontSize: 20,
  },
  securityText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 18,
    color: COLORS.primary,
    fontFamily: "PlusJakartaSans_500Medium",
  },
  continueButton: {
    minHeight: 56,
    borderRadius: 14,
    backgroundColor: COLORS.primary,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginTop: 24,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  continueText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontFamily: "PlusJakartaSans_700Bold",
  },
  arrowText: {
    color: "#FFFFFF",
    fontSize: 20,
  },
});
