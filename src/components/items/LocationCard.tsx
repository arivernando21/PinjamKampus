
import {
  ActivityIndicator,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  LocateFixed,
  MapPin,
  X,
} from "lucide-react-native";

import type {
  LocationStatus,
} from "../../hooks/useUserLocation";

const PRIMARY = "#167D57";

type LocationCardProps = {
  status: LocationStatus;
  error: string | null;
  canAskAgain: boolean;
  onRequest: () => void;
  onClear: () => void;
};

export default function LocationCard({
  status,
  error,
  canAskAgain,
  onRequest,
  onClear,
}: LocationCardProps) {
  const active = status === "granted";
  const loading = status === "loading";

  const openSettings =
    status === "denied" && !canAskAgain;

  const title = active
    ? "Lokasi aktif"
    : loading
      ? "Mengambil lokasi..."
      : "Temukan barang terdekat";

  const description = active
    ? "Jarak dihitung dari lokasi terakhir perangkat."
    : loading
      ? "Tunggu sebentar atau batalkan."
      : error ??
        "Aktifkan lokasi untuk rekomendasi barang di sekitarmu.";

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.iconBox}>
          {loading ? (
            <ActivityIndicator color={PRIMARY} />
          ) : active ? (
            <LocateFixed
              size={23}
              color={PRIMARY}
            />
          ) : (
            <MapPin
              size={23}
              color={PRIMARY}
            />
          )}
        </View>

        <View style={styles.content}>
          <Text style={styles.title}>
            {title}
          </Text>

          <Text style={styles.description}>
            {description}
          </Text>
        </View>

        {(active || loading) && (
          <Pressable
            onPress={onClear}
            hitSlop={10}
            accessibilityLabel="Nonaktifkan lokasi"
          >
            <X size={20} color="#64748B" />
          </Pressable>
        )}
      </View>

      {!loading && (
        <Pressable
          style={styles.button}
          onPress={
            openSettings
              ? () => {
                  void Linking.openSettings()
                    .catch(() => {});
                }
              : onRequest
          }
        >
          <LocateFixed
            size={15}
            color={PRIMARY}
          />

          <Text style={styles.buttonText}>
            {active
              ? "Perbarui lokasi"
              : openSettings
                ? "Buka pengaturan"
                : status === "idle"
                  ? "Aktifkan lokasi"
                  : "Coba lagi"}
          </Text>
        </Pressable>
      )}

      <Text style={styles.privacyText}>
        Lokasi hanya digunakan untuk menghitung
        jarak dan tidak disimpan ke database.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE5DC",
    borderRadius: 16,
    padding: 14,
    gap: 12,
  },

  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  iconBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: "#E7F0E5",
    alignItems: "center",
    justifyContent: "center",
  },

  content: {
    flex: 1,
    gap: 5,
  },

  title: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 13,
    color: "#192D24",
  },

  description: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 11,
    lineHeight: 18,
    color: "#64748B",
  },

  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: "#E7F0E5",
    borderRadius: 10,
    minHeight: 40,
  },

  buttonText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 12,
    color: PRIMARY,
  },

  privacyText: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 10,
    lineHeight: 16,
    color: "#64748B",
  },
});
