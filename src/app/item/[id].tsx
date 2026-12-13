import {
  useCallback,
  useState,
} from "react";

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

import {
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  ArrowLeft,
  MapPin,
  Package,
  PackageCheck,
  ShieldCheck,
} from "lucide-react-native";

import { itemService } from "../../services/item.service";

import { useAuth } from "../../providers/AuthProvider";

import { useStudentVerification } from "../../providers/StudentVerificationProvider";

import type { Item } from "../../types/item";

import { ReputationPanel, useRestriction } from "../../components/trust/TrustPanels";

const PRIMARY = "#167D57";
const TEXT = "#192D24";
const MUTED = "#64748B";

export default function ItemDetailScreen() {
  const router = useRouter();
  const restriction = useRestriction();

  const { id } =
    useLocalSearchParams<{ id: string }>();

  const { session, user } = useAuth();
  const { isVerified } = useStudentVerification();

  const userId = user?.id;

  const [item, setItem] = useState<Item | null>(null);

  const [imageUrl, setImageUrl] =
    useState<string | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [retryCount, setRetryCount] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadItem() {
        setLoading(true);
        setError(null);
        setItem(null);
        setImageUrl(null);

        if (!userId || !isVerified) {
          setLoading(false);
          return;
        }

        try {
          if (
            typeof id !== "string" ||
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)
          ) {
            throw new Error("ID barang tidak valid.");
          }

          const data =
            await itemService.getItemById(id);

          let url: string | null = null;

          try {
            url = await itemService.getImageUrl(
              data.image_path,
            );
          } catch {
            // Detail tetap ditampilkan tanpa foto.
          }

          if (active) {
            setItem(data);
            setImageUrl(url);
          }
        } catch (err) {
          if (active) {
            setError(
              err instanceof Error
                ? err.message
                : "Gagal memuat detail barang.",
            );
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      void loadItem();

      return () => {
        active = false;
      };
    }, [id, userId, isVerified, retryCount]),
  );

  function handleBorrowRequest() {
    if (!item || restriction.loading || restriction.error || restriction.data?.is_restricted !== false) return;

    if (!session || !userId || session.user.id !== userId || !isVerified) {
      Alert.alert(
        "Akses tidak tersedia",
        "Silakan masuk sebagai mahasiswa terverifikasi.",
      );
      return;
    }

    if (item.owner_id === userId) {
      Alert.alert(
        "Barang milikmu",
        "Kamu tidak dapat meminjam barang sendiri.",
      );

      return;
    }

    if (item.status !== "available") {
      Alert.alert(
        "Barang tidak tersedia",
        "Barang sedang dipesan atau dipinjam.",
      );

      return;
    }

    router.push({
      pathname: "/borrowing/request/[id]",
      params: {
        id: item.id,
      },
    });
  }

  function handleBack() {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/explore");
    }
  }

  const isOwner = item?.owner_id === userId;
  const available = item?.status === "available";
  const canBorrow = Boolean(
    item && available && !isOwner && isVerified && restriction.data?.is_restricted === false && !restriction.loading && !restriction.error &&
    userId && session?.user.id === userId,
  );

  const statusLabel =
    item?.status === "available"
      ? "Tersedia"
      : item?.status === "borrowed"
        ? "Sedang dipinjam"
        : "Tidak tersedia";

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Pressable
          style={styles.backButton}
          onPress={handleBack}
          accessibilityLabel="Kembali"
        >
          <ArrowLeft size={23} color={TEXT} />
        </Pressable>

        <Text style={styles.headerTitle}>
          Detail barang
        </Text>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color={PRIMARY}
          />

          <Text style={styles.bodyText}>
            Memuat detail barang...
          </Text>
        </View>
      ) : error || !item || !isVerified || !userId ? (
        <View style={styles.center}>
          <Package size={54} color={PRIMARY} />

          <Text style={styles.sectionTitle}>
            Barang tidak dapat ditampilkan
          </Text>

          <Text style={styles.errorText}>
            {error ?? "Barang tidak ditemukan atau akses tidak tersedia."}
          </Text>

          <Pressable
            style={styles.retryButton}
            onPress={() =>
              setRetryCount((value) => value + 1)
            }
          >
            <Text style={styles.buttonText}>
              Coba lagi
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >
            <View style={styles.imageContainer}>
              {imageUrl ? (
                <Image
                  source={{ uri: imageUrl }}
                  style={styles.image}
                  resizeMode="contain"
                  onError={() => setImageUrl(null)}
                />
              ) : (
                <Package
                  size={72}
                  color={PRIMARY}
                />
              )}
            </View>

            <View style={styles.badgeRow}>
              <View
                style={[
                  styles.statusBadge,
                  !available &&
                    styles.unavailableBadge,
                ]}
              >
                <Text
                  style={[
                    styles.statusText,
                    !available &&
                      styles.unavailableText,
                  ]}
                >
                  {statusLabel}
                </Text>
              </View>

              <Text style={styles.category}>
                {item.category}
              </Text>
            </View>

            <Text style={styles.title}>
              {item.name}
            </Text>

            <Text style={styles.price}>
              Gratis dipinjam
            </Text>

            {isOwner && (
              <View style={styles.ownerBox}>
                <Text style={styles.ownerText}>
                  Barang ini milik kamu.
                </Text>
              </View>
            )}

            <View style={styles.infoCard}>
              <PackageCheck
                size={25}
                color={PRIMARY}
              />

              <View style={styles.infoContent}>
                <Text style={styles.label}>
                  Kondisi barang
                </Text>

                <Text style={styles.infoValue}>
                  {item.condition}
                </Text>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>
                Deskripsi barang
              </Text>

              <Text style={styles.bodyText}>
                {item.description}
              </Text>
            </View>

            <View style={styles.infoCard}>
              <MapPin
                size={25}
                color={PRIMARY}
              />

              <View style={styles.infoContent}>
                <Text style={styles.label}>
                  Titik pengambilan
                </Text>

                <Text style={styles.infoValue}>
                  {item.pickup_location}
                </Text>

                <Text style={styles.label}>
                  Universitas Sriwijaya
                </Text>
              </View>
            </View>

            <ReputationPanel userId={item.owner_id} title="Reputasi pemilik barang" />
            <View style={styles.securityBox}>
              <ShieldCheck
                size={25}
                color={PRIMARY}
              />

              <Text style={styles.securityText}>
                Peminjaman diperuntukkan bagi
                mahasiswa yang telah terverifikasi.
              </Text>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <Pressable
              disabled={!canBorrow}
              onPress={handleBorrowRequest}
              accessibilityRole="button"
              accessibilityState={{ disabled: !canBorrow }}
              style={[
                styles.borrowButton,
                !canBorrow && styles.disabledButton,
              ]}
            >
              <Text style={styles.buttonText}>
                {isOwner
                  ? "Barang milik kamu"
                  : !available
                    ? "Barang tidak tersedia"
                    : "Ajukan peminjaman"}
              </Text>
            </Pressable>

            {!isOwner && available && (restriction.loading || restriction.error || restriction.data?.is_restricted) && <Text style={styles.footerNote} onPress={restriction.error ? restriction.retry : undefined}>{restriction.loading ? "Memeriksa status akun..." : restriction.error ? "Status akun gagal diperiksa. Ketuk untuk coba lagi." : "Akun dibatasi untuk peminjaman baru."}</Text>}
            {canBorrow && (
              <Text style={styles.footerNote}>
                Pengajuan memerlukan persetujuan pemilik barang.
              </Text>
            )}
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9F3",
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 14,
  },

  backButton: {
    width: 44,
    height: 44,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  headerTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 17,
    color: TEXT,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 28,
    gap: 16,
  },

  imageContainer: {
    width: "100%",
    aspectRatio: 1.25,
    backgroundColor: "#E7F0E5",
    borderRadius: 20,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },

  image: {
    width: "100%",
    height: "100%",
  },

  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },

  statusBadge: {
    backgroundColor: "#E7F0E5",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 9,
  },

  unavailableBadge: {
    backgroundColor: "#FEE2E2",
  },

  statusText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 11,
    color: PRIMARY,
  },

  unavailableText: {
    color: "#B91C1C",
  },

  category: {
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 12,
    color: MUTED,
  },

  title: {
    fontFamily: "PlusJakartaSans_800ExtraBold",
    fontSize: 25,
    lineHeight: 34,
    color: TEXT,
  },

  price: {
    fontFamily: "PlusJakartaSans_800ExtraBold",
    fontSize: 19,
    color: PRIMARY,
  },

  ownerBox: {
    padding: 12,
    backgroundColor: "#E3EDF8",
    borderRadius: 12,
  },

  ownerText: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 12,
    color: "#315B83",
  },

  infoCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE5DC",
    borderRadius: 16,
    padding: 16,
  },

  infoContent: {
    flex: 1,
    gap: 5,
  },

  label: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 12,
    color: MUTED,
  },

  infoValue: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 14,
    color: TEXT,
  },

  section: {
    gap: 10,
  },

  sectionTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 17,
    color: TEXT,
  },

  bodyText: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 13,
    lineHeight: 23,
    color: MUTED,
  },

  securityBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    backgroundColor: "#E7F0E5",
    borderRadius: 14,
  },

  securityText: {
    flex: 1,
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 12,
    lineHeight: 20,
    color: PRIMARY,
  },

  footer: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderColor: "#DCE5DC",
    backgroundColor: "#FFFFFF",
    gap: 8,
  },

  borrowButton: {
    backgroundColor: PRIMARY,
    minHeight: 54,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },

  disabledButton: {
    backgroundColor: "#A5BCAF",
  },

  buttonText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 14,
    color: "#FFFFFF",
  },

  footerNote: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 11,
    color: MUTED,
    textAlign: "center",
  },

  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 14,
  },

  errorText: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 13,
    lineHeight: 21,
    color: MUTED,
    textAlign: "center",
  },

  retryButton: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
});
