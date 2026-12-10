import { useRef, useState } from "react";

import {
  ActivityIndicator,
  Alert,
  Image,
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

import * as ImagePicker from "expo-image-picker";

import {
  Camera,
  CheckCircle2,
  Handshake,
  MapPin,
  PackagePlus,
  ShieldCheck,
  X,
} from "lucide-react-native";

import { useStudentVerification } from "../../providers/StudentVerificationProvider";

import { itemService } from "../../services/item.service";

import {
  ITEM_CATEGORIES,
  ITEM_CONDITIONS,
  type ItemCategory,
  type ItemCondition,
  type ItemImage,
} from "../../types/item";

const PRIMARY = "#167D57";
const BACKGROUND = "#F7F9F3";
const ACCENT = "#DDF4A5";
const TEXT = "#192D24";
const MUTED = "#64748B";
const BORDER = "#DCE5DC";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function AddItemScreen() {
  const router = useRouter();

  const { isVerified } = useStudentVerification();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const [category, setCategory] = useState<ItemCategory>("Akademik");

  const [condition, setCondition] = useState<ItemCondition>("Baik");

  const [image, setImage] = useState<ItemImage | null>(null);

  const [pickupLocation, setPickupLocation] = useState("");

  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");

  const [submitting, setSubmitting] = useState(false);

  const [errorMessage, setErrorMessage] = useState("");

  const submittingRef = useRef(false);

  async function handlePickImage() {
    if (submittingRef.current) return;

    try {
      setErrorMessage("");

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          "Izin diperlukan",
          "Izinkan akses galeri untuk memilih foto barang.",
        );

        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (result.canceled) return;

      const asset = result.assets[0];

      if (!asset) return;

      if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE) {
        setErrorMessage("Ukuran foto maksimal 5 MB.");

        return;
      }

      setImage({
        uri: asset.uri,
      });
    } catch {
      setErrorMessage("Gagal membuka galeri. Silakan coba lagi.");
    }
  }

  function resetForm() {
    setName("");
    setDescription("");
    setCategory("Akademik");
    setCondition("Baik");
    setImage(null);
    setPickupLocation("");
    setLatitude("");
    setLongitude("");
    setErrorMessage("");
  }

  async function handleSubmit() {
    if (submittingRef.current) return;

    setErrorMessage("");

    if (!isVerified) {
      setErrorMessage("Identitas mahasiswa belum terverifikasi.");

      return;
    }

    if (!image) {
      setErrorMessage("Silakan pilih foto barang terlebih dahulu.");

      return;
    }

    if (name.trim().length < 3) {
      setErrorMessage("Nama barang minimal 3 karakter.");

      return;
    }

    if (description.trim().length < 10) {
      setErrorMessage("Deskripsi barang minimal 10 karakter.");

      return;
    }

    if (pickupLocation.trim().length < 3) {
      setErrorMessage("Masukkan titik pengambilan barang.");

      return;
    }

    if (!latitude.trim() || !longitude.trim()) {
      setErrorMessage("Masukkan koordinat titik pengambilan.");

      return;
    }

    const lat = Number(latitude.trim().replace(",", "."));

    const lng = Number(longitude.trim().replace(",", "."));

    if (
      !Number.isFinite(lat) ||
      !Number.isFinite(lng) ||
      lat < -90 ||
      lat > 90 ||
      lng < -180 ||
      lng > 180
    ) {
      setErrorMessage("Koordinat lokasi tidak valid.");

      return;
    }

    try {
      submittingRef.current = true;
      setSubmitting(true);

      await itemService.createItem(
        {
          name,
          description,
          category,
          condition,
          pickup_location: pickupLocation,
          latitude: lat,
          longitude: lng,
        },
        image,
      );

      resetForm();

      Alert.alert(
        "Barang berhasil dipublikasikan!",
        "Barangmu sekarang tersedia untuk dipinjam oleh teman kampus.",
        [
          {
            text: "Tambah lagi",
            style: "cancel",
          },
          {
            text: "Lihat katalog",
            onPress: () => router.replace("/explore"),
          },
        ],
        {
          cancelable: false,
        },
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal mempublikasikan barang.",
      );
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.content}
        >
          {/* Header */}

          <View style={styles.header}>
            <Text style={styles.title}>Tambah barang</Text>

            <Text style={styles.subtitle}>
              Bagikan barang yang bisa dipinjam oleh teman kampus.
            </Text>
          </View>

          {/* Verification Badge */}

          {isVerified && (
            <View style={styles.verifiedBadge}>
              <ShieldCheck size={18} color={PRIMARY} />

              <Text style={styles.verifiedText}>Mahasiswa terverifikasi</Text>
            </View>
          )}

          {/* Item Image */}

          <View style={styles.field}>
            <Text style={styles.label}>Foto barang *</Text>

            {image ? (
              <View style={styles.previewContainer}>
                <Image
                  source={{ uri: image.uri }}
                  style={styles.preview}
                  resizeMode="cover"
                />

                <Pressable
                  disabled={submitting}
                  style={styles.removeImage}
                  onPress={() => setImage(null)}
                >
                  <X size={20} color="#FFFFFF" />
                </Pressable>

                <Pressable
                  disabled={submitting}
                  style={styles.changeImage}
                  onPress={handlePickImage}
                >
                  <Camera size={16} color="#FFFFFF" />

                  <Text style={styles.changeImageText}>Ganti foto</Text>
                </Pressable>
              </View>
            ) : (
              <Pressable
                style={styles.uploadBox}
                disabled={submitting}
                onPress={handlePickImage}
              >
                <View style={styles.uploadIcon}>
                  <Camera size={30} color={PRIMARY} strokeWidth={1.8} />
                </View>

                <Text style={styles.uploadTitle}>Pilih foto barang</Text>

                <Text style={styles.helperText}>Ambil foto dari galeri HP</Text>

                <Text style={styles.helperText}>
                  JPG, PNG, WEBP · Maks. 5 MB
                </Text>
              </Pressable>
            )}
          </View>

          {/* Item Name */}

          <View style={styles.field}>
            <Text style={styles.label}>Nama barang *</Text>

            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Contoh: Kalkulator Scientific"
              placeholderTextColor="#94A3B8"
              maxLength={100}
              editable={!submitting}
            />
          </View>

          {/* Category */}

          <View style={styles.field}>
            <Text style={styles.label}>Kategori barang *</Text>

            <View style={styles.chips}>
              {ITEM_CATEGORIES.map((item) => (
                <Pressable
                  key={item}
                  disabled={submitting}
                  onPress={() => setCategory(item)}
                  style={[styles.chip, category === item && styles.activeChip]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      category === item && styles.activeChipText,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Condition */}

          <View style={styles.field}>
            <Text style={styles.label}>Kondisi barang *</Text>

            <View style={styles.chips}>
              {ITEM_CONDITIONS.map((item) => (
                <Pressable
                  key={item}
                  disabled={submitting}
                  onPress={() => setCondition(item)}
                  style={[styles.chip, condition === item && styles.activeChip]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      condition === item && styles.activeChipText,
                    ]}
                  >
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {/* Description */}

          <View style={styles.field}>
            <Text style={styles.label}>Deskripsi barang *</Text>

            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              placeholder="Jelaskan kondisi, fungsi, dan kelengkapan barang..."
              placeholderTextColor="#94A3B8"
              multiline
              maxLength={1000}
              textAlignVertical="top"
              editable={!submitting}
            />

            <Text style={styles.characterCount}>{description.length}/1000</Text>
          </View>

          {/* Pickup Location */}

          <View style={styles.field}>
            <Text style={styles.label}>Titik pengambilan *</Text>

            <View style={styles.locationInput}>
              <MapPin size={20} color={PRIMARY} />

              <TextInput
                style={styles.locationTextInput}
                value={pickupLocation}
                onChangeText={setPickupLocation}
                placeholder="Contoh: Perpustakaan UNSRI"
                placeholderTextColor="#94A3B8"
                maxLength={150}
                editable={!submitting}
              />
            </View>

            <Text style={styles.helperText}>
              Gunakan lokasi publik kampus, bukan alamat rumah atau kos.
            </Text>

            <View style={styles.coordinateRow}>
              <View style={styles.coordinateField}>
                <Text style={styles.smallLabel}>Latitude</Text>

                <TextInput
                  style={styles.input}
                  value={latitude}
                  onChangeText={setLatitude}
                  placeholder="-2.000000"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numbers-and-punctuation"
                  editable={!submitting}
                />
              </View>

              <View style={styles.coordinateField}>
                <Text style={styles.smallLabel}>Longitude</Text>

                <TextInput
                  style={styles.input}
                  value={longitude}
                  onChangeText={setLongitude}
                  placeholder="104.000000"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numbers-and-punctuation"
                  editable={!submitting}
                />
              </View>
            </View>

            <Text style={styles.helperText}>
              Koordinat titik pengambilan digunakan untuk rekomendasi barang
              terdekat.
            </Text>
          </View>

          {/* Free Borrowing */}

          <View style={styles.infoBox}>
            <Handshake size={28} color={PRIMARY} />

            <View style={styles.infoContent}>
              <Text style={styles.infoTitle}>Peminjaman gratis</Text>

              <Text style={styles.infoDescription}>
                Berbagi tanpa biaya dengan teman satu kampus.
              </Text>
            </View>

            <CheckCircle2 size={20} color={PRIMARY} />
          </View>

          {/* Error Message */}

          {errorMessage !== "" && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          )}

          {/* Submit */}

          <Pressable
            disabled={submitting}
            onPress={handleSubmit}
            style={[styles.submitButton, submitting && styles.disabledButton]}
          >
            {submitting ? (
              <>
                <ActivityIndicator color="#FFFFFF" />

                <Text style={styles.buttonText}>Mempublikasikan...</Text>
              </>
            ) : (
              <>
                <PackagePlus size={21} color="#FFFFFF" />

                <Text style={styles.buttonText}>Publikasikan barang</Text>
              </>
            )}
          </Pressable>

          <Text style={styles.footer}>
            Pastikan informasi dan kondisi barang sesuai dengan keadaan
            sebenarnya.
          </Text>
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

  content: {
    padding: 20,
    paddingBottom: 32,
    gap: 22,
  },

  header: {
    gap: 7,
  },

  title: {
    fontFamily: "PlusJakartaSans_800ExtraBold",
    fontSize: 26,
    color: TEXT,
    letterSpacing: -0.7,
  },

  subtitle: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 13,
    lineHeight: 21,
    color: MUTED,
  },

  verifiedBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 7,
    backgroundColor: "#E7F0E5",
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
  },

  verifiedText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 11,
    color: PRIMARY,
  },

  field: {
    gap: 10,
  },

  label: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 14,
    color: TEXT,
  },

  smallLabel: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 11,
    color: MUTED,
  },

  uploadBox: {
    minHeight: 190,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#B5CDBB",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    gap: 8,
  },

  uploadIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: ACCENT,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },

  uploadTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 14,
    color: TEXT,
  },

  helperText: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 11,
    lineHeight: 18,
    color: MUTED,
  },

  previewContainer: {
    height: 220,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: "#E7F0E5",
  },

  preview: {
    width: "100%",
    height: "100%",
  },

  removeImage: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.65)",
    alignItems: "center",
    justifyContent: "center",
  },

  changeImage: {
    position: "absolute",
    bottom: 12,
    right: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
  },

  changeImageText: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 11,
    color: "#FFFFFF",
  },

  input: {
    minHeight: 54,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 13,
    color: TEXT,
  },

  textArea: {
    minHeight: 125,
  },

  characterCount: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 10,
    color: MUTED,
    textAlign: "right",
  },

  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  chip: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 12,
  },

  activeChip: {
    backgroundColor: PRIMARY,
    borderColor: PRIMARY,
  },

  chipText: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 12,
    color: MUTED,
  },

  activeChipText: {
    color: "#FFFFFF",
  },

  locationInput: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 54,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 13,
    paddingHorizontal: 14,
  },

  locationTextInput: {
    flex: 1,
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 13,
    color: TEXT,
    paddingVertical: 12,
  },

  coordinateRow: {
    flexDirection: "row",
    gap: 12,
  },

  coordinateField: {
    flex: 1,
    gap: 7,
  },

  infoBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#E7F0E5",
  },

  infoContent: {
    flex: 1,
    gap: 5,
  },

  infoTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 13,
    color: PRIMARY,
  },

  infoDescription: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 11,
    lineHeight: 18,
    color: PRIMARY,
  },

  errorBox: {
    backgroundColor: "#FEE2E2",
    padding: 14,
    borderRadius: 12,
  },

  errorText: {
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 12,
    lineHeight: 20,
    color: "#B91C1C",
  },

  submitButton: {
    minHeight: 56,
    borderRadius: 14,
    backgroundColor: PRIMARY,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  disabledButton: {
    opacity: 0.65,
  },

  buttonText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 14,
    color: "#FFFFFF",
  },

  footer: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 11,
    lineHeight: 18,
    color: MUTED,
    textAlign: "center",
  },
});
