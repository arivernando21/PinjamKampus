import {
  studentVerificationService,
} from "../services/student-verification.service";

import { useState } from "react";

import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useRouter } from "expo-router";

import { SafeAreaView } from
  "react-native-safe-area-context";

import * as ImagePicker from "expo-image-picker";

import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  CreditCard,
  ImagePlus,
  ShieldCheck,
  X,
} from "lucide-react-native";

import { useAuth } from "../providers/AuthProvider";

import {
  getStudentIdentityDraft,
  clearStudentIdentityDraft,
} from "../utils/student-verification-draft";

const PRIMARY = "#167D57";
const BACKGROUND = "#F5F8F1";
const SECONDARY = "#DDF4A5";
const TEXT = "#172B22";
const MUTED = "#64748B";
const BORDER = "#DCE5DC";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function UploadKtmScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [image, setImage] =
    useState<ImagePicker.ImagePickerAsset | null>(
      null,
    );

  const [errorMessage, setErrorMessage] =
    useState("");

  const [submitting, setSubmitting] =
    useState(false);

  const identity = user
    ? getStudentIdentityDraft(user.id)
    : null;

  function validateImage(
    asset: ImagePicker.ImagePickerAsset,
  ) {
    setErrorMessage("");

    if (
      asset.fileSize !== undefined &&
      asset.fileSize > MAX_FILE_SIZE
    ) {
      setErrorMessage(
        "Ukuran foto maksimal 5 MB.",
      );

      return;
    }

    if (
      asset.mimeType &&
      !ALLOWED_TYPES.includes(asset.mimeType)
    ) {
      setErrorMessage(
        "Gunakan foto JPG, PNG, atau WEBP.",
      );

      return;
    }

    setImage(asset);
  }

  async function pickImage() {
    try {
      setErrorMessage("");

      const result =
        await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          allowsEditing: false,
          quality: 0.8,
          allowsMultipleSelection: false,
        });

      if (!result.canceled && result.assets[0]) {
        validateImage(result.assets[0]);
      }
    } catch {
      setErrorMessage(
        "Gagal membuka galeri. Silakan coba lagi.",
      );
    }
  }

  async function takePhoto() {
    try {
      setErrorMessage("");

      const permission =
        await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Izin kamera diperlukan",
          "Izinkan akses kamera untuk mengambil foto KTM.",
        );

        return;
      }

      const result =
        await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],
          allowsEditing: false,
          quality: 0.8,
        });

      if (!result.canceled && result.assets[0]) {
        validateImage(result.assets[0]);
      }
    } catch {
      setErrorMessage(
        "Gagal membuka kamera. Silakan coba lagi.",
      );
    }
  }

  function removeImage() {
    setImage(null);
    setErrorMessage("");
  }



  async function handleSubmit() {
    if (submitting) return;

    if (!user) {
        router.replace("/login");
        return;
    }

    if (!identity) {
        router.replace("/student-identity");
        return;
    }

    if (!image) {
        setErrorMessage(
        "Silakan unggah foto KTM terlebih dahulu.",
        );

        return;
    }

    try {
        setSubmitting(true);
        setErrorMessage("");

        await studentVerificationService
        .submitVerification(identity, image);

        clearStudentIdentityDraft();

        router.replace("/verification-status");
    } catch (error) {
        setErrorMessage(
        error instanceof Error
            ? error.message
            : "Gagal mengajukan verifikasi.",
        );
    } finally {
        setSubmitting(false);
    }
  }



  if (!identity) {
    return (
      <SafeAreaView style={styles.centered}>
        <CreditCard size={48} color={PRIMARY} />

        <Text style={styles.title}>
          Lengkapi identitas dahulu
        </Text>

        <Text style={styles.description}>
          Silakan isi formulir identitas mahasiswa
          sebelum mengunggah KTM.
        </Text>

        <Pressable
          style={styles.submitButton}
          onPress={() =>
            router.replace("/student-identity")
          }
        >
          <Text style={styles.submitText}>
            Isi Identitas Mahasiswa
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            disabled={submitting}
            accessibilityRole="button"
            accessibilityLabel="Kembali"
            onPress={() => {
              if (router.canGoBack()) {
                router.back();
              } else {
                router.replace("/student-identity");
              }
            }}
          >
            <ArrowLeft size={22} color={TEXT} />
          </Pressable>

          <Text style={styles.stepText}>
            Langkah 2 dari 2
          </Text>
        </View>

        <View style={styles.progressContainer}>
          <View style={styles.progressBar} />
          <View style={styles.progressBar} />
        </View>

        <View style={styles.iconContainer}>
          <CreditCard size={30} color={PRIMARY} />
        </View>

        <Text style={styles.title}>
          Unggah Kartu Mahasiswa
        </Text>

        <Text style={styles.description}>
          Unggah foto KTM yang jelas untuk membantu
          kami memverifikasi identitas kamu.
        </Text>

        <View style={styles.uploadCard}>
          {image ? (
            <View style={styles.previewContainer}>
              <Image
                source={{ uri: image.uri }}
                style={styles.preview}
                resizeMode="contain"
              />

              <Pressable
                style={styles.removeButton}
                disabled={submitting}
                accessibilityRole="button"
                accessibilityLabel="Hapus foto"
                onPress={removeImage}
              >
                <X size={18} color="#FFFFFF" />
              </Pressable>

              <View style={styles.selectedBadge}>
                <CheckCircle2
                  size={18}
                  color={PRIMARY}
                />

                <Text style={styles.selectedText}>
                  Foto berhasil dipilih
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.placeholder}>
              <View style={styles.placeholderIcon}>
                <CreditCard
                  size={58}
                  color={PRIMARY}
                  strokeWidth={1.5}
                />
              </View>

              <Text style={styles.uploadTitle}>
                Unggah foto KTM
              </Text>

              <Text style={styles.helperText}>
                JPG, PNG, WEBP • Maks. 5 MB
              </Text>
            </View>
          )}

          <Pressable
            style={styles.galleryButton}
            disabled={submitting}
            onPress={pickImage}
          >
            <ImagePlus size={20} color={PRIMARY} />

            <Text style={styles.actionText}>
              {image
                ? "Ganti foto"
                : "Pilih dari galeri"}
            </Text>
          </Pressable>

          <Pressable
            style={styles.cameraButton}
            disabled={submitting}
            onPress={takePhoto}
          >
            <Camera size={20} color={PRIMARY} />

            <Text style={styles.actionText}>
              Ambil foto
            </Text>
          </Pressable>
        </View>

        {errorMessage !== "" && (
          <Text style={styles.errorText}>
            {errorMessage}
          </Text>
        )}

        <View style={styles.requirements}>
          <Text style={styles.requirementTitle}>
            Pastikan foto KTM kamu:
          </Text>

          {[
            "Terlihat jelas dan tidak buram",
            "Nama dan NIM dapat dibaca",
            "Seluruh bagian kartu terlihat",
          ].map((item) => (
            <View
              key={item}
              style={styles.requirementRow}
            >
              <CheckCircle2
                size={17}
                color={PRIMARY}
              />

              <Text style={styles.requirementText}>
                {item}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.securityBox}>
          <ShieldCheck size={24} color={PRIMARY} />

          <Text style={styles.securityText}>
            Dokumen kamu disimpan secara privat
            untuk keperluan verifikasi identitas
            mahasiswa.
          </Text>
        </View>

        
    <Pressable
        disabled={!image || submitting}
        onPress={handleSubmit}
        style={[
            styles.submitButton,
            (!image || submitting) &&
            styles.disabledButton,
        ]}
    >
        {submitting ? (
            <>
            <ActivityIndicator color="#FFFFFF" />

            <Text style={styles.submitText}>
                Mengirim pengajuan...
            </Text>
            </>
        ) : (
            <>
            <Text style={styles.submitText}>
                Ajukan Verifikasi
            </Text>

            <ArrowRight
                size={20}
                color="#FFFFFF"
            />
            </>
        )}
    </Pressable>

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
    gap: 16,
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
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },

  stepText: {
    fontSize: 12,
    color: PRIMARY,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },

  progressContainer: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 24,
  },

  progressBar: {
    flex: 1,
    height: 5,
    borderRadius: 8,
    backgroundColor: PRIMARY,
  },

  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: SECONDARY,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },

  title: {
    fontSize: 26,
    lineHeight: 35,
    color: TEXT,
    fontFamily: "PlusJakartaSans_800ExtraBold",
    marginBottom: 10,
  },

  description: {
    fontSize: 13,
    lineHeight: 21,
    color: MUTED,
    fontFamily: "PlusJakartaSans_400Regular",
  },

  uploadCard: {
    marginTop: 24,
    padding: 18,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: BORDER,
    backgroundColor: "#FFFFFF",
    gap: 12,
  },

  placeholder: {
    alignItems: "center",
    paddingVertical: 14,
    gap: 8,
  },

  placeholderIcon: {
    width: 130,
    height: 90,
    borderRadius: 16,
    backgroundColor: "#E7F0E5",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },

  uploadTitle: {
    fontSize: 15,
    color: TEXT,
    fontFamily: "PlusJakartaSans_700Bold",
  },

  helperText: {
    fontSize: 11,
    color: MUTED,
    fontFamily: "PlusJakartaSans_400Regular",
  },

  previewContainer: {
    position: "relative",
    gap: 12,
  },

  preview: {
    width: "100%",
    height: 200,
    borderRadius: 12,
    backgroundColor: BACKGROUND,
  },

  removeButton: {
    position: "absolute",
    top: 8,
    right: 8,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#B91C1C",
    alignItems: "center",
    justifyContent: "center",
  },

  selectedBadge: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },

  selectedText: {
    color: PRIMARY,
    fontSize: 12,
    fontFamily: "PlusJakartaSans_600SemiBold",
  },

  galleryButton: {
    minHeight: 50,
    borderRadius: 12,
    backgroundColor: "#E7F0E5",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  cameraButton: {
    minHeight: 50,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: BORDER,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  actionText: {
    color: PRIMARY,
    fontSize: 13,
    fontFamily: "PlusJakartaSans_700Bold",
  },

  requirements: {
    marginTop: 24,
    gap: 12,
  },

  requirementTitle: {
    fontSize: 14,
    color: TEXT,
    fontFamily: "PlusJakartaSans_700Bold",
  },

  requirementRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  requirementText: {
    flex: 1,
    fontSize: 12,
    color: TEXT,
    fontFamily: "PlusJakartaSans_400Regular",
  },

  securityBox: {
    marginTop: 24,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: "#E7F0E5",
  },

  securityText: {
    flex: 1,
    fontSize: 11,
    lineHeight: 18,
    color: PRIMARY,
    fontFamily: "PlusJakartaSans_500Medium",
  },

  errorText: {
    color: "#B91C1C",
    fontSize: 12,
    marginTop: 12,
    fontFamily: "PlusJakartaSans_500Medium",
  },

  submitButton: {
    width: "100%",
    minHeight: 56,
    borderRadius: 14,
    backgroundColor: PRIMARY,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    marginTop: 24,
  },

  disabledButton: {
    backgroundColor: "#A4B8AA",
  },

  submitText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontFamily: "PlusJakartaSans_700Bold",
  },
});
