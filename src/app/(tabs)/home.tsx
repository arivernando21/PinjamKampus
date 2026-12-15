import { COLORS } from "../../constants/colors";
import { FONTS } from "../../constants/typography";
import { useMemo } from "react";

import LocationCard from "../../components/items/LocationCard";

import { useUserLocation } from "../../hooks/useUserLocation";

import { getNearbyItems } from "../../utils/item-recommendation";

import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";

import {
  ArrowRight,
  BookOpen,
  Calculator,
  ChevronRight,
  Handshake,
  Laptop,
  LayoutGrid,
  MapPin,
  PackageSearch,
  Search,
  ShieldCheck,
  UserRound,
} from "lucide-react-native";

import { useAuth } from "../../providers/AuthProvider";
import { useStudentVerification } from "../../providers/StudentVerificationProvider";

import ItemCard from "../../components/items/ItemCard";

import { useItemCatalog } from "../../hooks/useItemCatalog";

const PRIMARY = COLORS.primary;
const BACKGROUND = COLORS.background;
const ACCENT = COLORS.secondary;
const TEXT = COLORS.textPrimary;
const MUTED = COLORS.textSecondary;
const BORDER = COLORS.cardBorder;

const CATEGORIES = [
  {
    name: "Akademik",
    Icon: Calculator,
    color: "#E3F0E6",
  },
  {
    name: "Elektronik",
    Icon: Laptop,
    color: "#E3EDF8",
  },
  {
    name: "Buku",
    Icon: BookOpen,
    color: "#FFF0D5",
  },
  {
    name: "Lainnya",
    Icon: LayoutGrid,
    color: "#EDE7F7",
  },
];

export default function HomeScreen() {
  const router = useRouter();

  const { user } = useAuth();

  const { verification, isVerified } =
    useStudentVerification();

  const {
    items,
    loading,
    refreshing,
    error,
    refresh,
  } = useItemCatalog();

  
const {
  coordinates,
  status: locationStatus,
  error: locationError,
  canAskAgain,
  requestLocation,
  clearLocation,
} = useUserLocation();

const nearbyItems = useMemo(() => {
  if (!coordinates) {
    return [];
  }

  return getNearbyItems(
    items,
    coordinates,
  );
}, [items, coordinates]);

const hasLocation = coordinates !== null;

const featuredItems = (
  hasLocation
    ? nearbyItems
    : items
).slice(0, 4);

const distanceById = useMemo(() => {
  return new Map(
    nearbyItems.map((item) => [
      item.id,
      item.distanceLabel,
    ]),
  );
}, [nearbyItems]);


  const fullName =
    verification?.full_name ??
    (typeof user?.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "Teman kampus");

  const firstName =
    fullName.trim().split(/\s+/)[0] || "Teman kampus";

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void refresh()}
            colors={[PRIMARY]}
            tintColor={PRIMARY}
          />
        }
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.brand}>
              PinjamKampus
              <Text style={styles.brandDot}>.</Text>
            </Text>

            <View style={styles.locationRow}>
              <MapPin size={13} color={PRIMARY} />

              <Text style={styles.locationText}>
                Universitas Sriwijaya
              </Text>
            </View>
          </View>

          <Pressable
            style={styles.avatar}
            accessibilityRole="button"
            accessibilityLabel="Buka profil"
            onPress={() => router.push("/profile")}
          >
            <UserRound size={23} color={PRIMARY} />
          </Pressable>
        </View>

        {/* Greeting */}
        <View style={styles.greeting}>
          <View style={styles.greetingRow}>
            <Text style={styles.greetingTitle}>
              Halo, {firstName}!
            </Text>

            {isVerified && (
              <ShieldCheck
                size={21}
                color={PRIMARY}
              />
            )}
          </View>

          <Text style={styles.subtitle}>
            Apa yang kamu butuhkan hari ini?
          </Text>
        </View>

        {/* Search */}
        <Pressable
          style={styles.searchBox}
          accessibilityRole="button"
          accessibilityLabel="Cari barang"
          onPress={() => router.push("/explore")}
        >
          <Search size={21} color={MUTED} />

          <Text style={styles.searchPlaceholder}>
            Cari barang kebutuhan kuliah...
          </Text>
        </Pressable>

        {/* Hero Banner */}
        <LinearGradient
          colors={[COLORS.primary, COLORS.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.banner}
        >
          <View style={styles.bannerContent}>
            <Text style={styles.bannerLabel}>
              BERBAGI LEBIH MUDAH
            </Text>

            <Text style={styles.bannerTitle}>
              Nggak harus beli, pinjam aja.
            </Text>

            <Text style={styles.bannerDescription}>
              Hemat bersama teman kampus.
            </Text>

            <Pressable
              style={styles.bannerButton}
              onPress={() => router.push("/explore")}
            >
              <Text style={styles.bannerButtonText}>
                Jelajahi barang
              </Text>

              <ArrowRight size={15} color={PRIMARY} />
            </Pressable>
          </View>

          <View style={styles.bannerIllustration}>
            <Handshake
              size={65}
              color={ACCENT}
              strokeWidth={1.5}
            />
          </View>
        </LinearGradient>

        {/* Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Kategori barang
          </Text>

          <View style={styles.categoryRow}>
            {CATEGORIES.map(({ name, Icon, color }) => (
              <Pressable
                key={name}
                style={styles.categoryItem}
                onPress={() =>
                  router.push({
                    pathname: "/explore",
                    params: { category: name },
                  })
                }
              >
                <View
                  style={[
                    styles.categoryIcon,
                    { backgroundColor: color },
                  ]}
                >
                  <Icon
                    size={25}
                    color={PRIMARY}
                    strokeWidth={1.8}
                  />
                </View>

                <Text style={styles.categoryText}>
                  {name}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        
        {/* Featured Items */}
        <View style={styles.section}>
          <LocationCard
            status={locationStatus}
            error={locationError}
            canAskAgain={canAskAgain}
            onRequest={() => void requestLocation()}
            onClear={clearLocation}
          />

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>
              {hasLocation
                ? "Barang terdekat"
                : "Barang terbaru"}
            </Text>

            <Pressable
              style={styles.seeAll}
              onPress={() =>
                router.push({
                  pathname: "/explore",
                  params: {
                    category: "Semua",
                    sort: hasLocation
                      ? "nearest"
                      : "latest",
                  },
                })
              }
            >
              <Text style={styles.seeAllText}>
                Lihat semua
              </Text>

              <ChevronRight
                size={15}
                color={PRIMARY}
              />
            </Pressable>
          </View>

          {loading ? (
            <View style={styles.emptyCard}>
              <ActivityIndicator
                size="large"
                color={PRIMARY}
              />

              <Text style={styles.emptyDescription}>
                Memuat barang...
              </Text>
            </View>
          ) : error ? (
            <View style={styles.emptyCard}>
              <PackageSearch
                size={34}
                color={PRIMARY}
              />

              <Text style={styles.emptyTitle}>
                Barang gagal dimuat
              </Text>

              <Text style={styles.emptyDescription}>
                {error}
              </Text>

              <Pressable
                style={styles.outlineButton}
                onPress={() => void refresh()}
                disabled={refreshing}
              >
                <Text style={styles.outlineButtonText}>
                  {refreshing
                    ? "Memuat..."
                    : "Coba lagi"}
                </Text>
              </Pressable>
            </View>
          ) : featuredItems.length === 0 ? (
            <View style={styles.emptyCard}>
              <View style={styles.emptyIcon}>
                <PackageSearch
                  size={34}
                  color={PRIMARY}
                />
              </View>

              <Text style={styles.emptyTitle}>
                Belum ada barang
              </Text>

              <Text style={styles.emptyDescription}>
                Jadilah yang pertama berbagi barang
                dengan teman kampus.
              </Text>

              <Pressable
                style={styles.outlineButton}
                onPress={() => router.push("/add-item")}
              >
                <Text style={styles.outlineButtonText}>
                  Tambahkan barang
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.itemGrid}>
              {featuredItems.map((item) => (
                <View
                  key={item.id}
                  style={styles.itemGridCell}
                >
                  <ItemCard
                    item={item}
                    imageUrl={item.imageUrl}
                    distanceLabel={
                      distanceById.get(item.id)
                    }
                    onPress={() =>
                      router.push({
                        pathname: "/item/[id]",
                        params: { id: item.id },
                      })
                    }
                  />
                </View>
              ))}
            </View>
          )}
        </View>



        {/* Trust Section */}
        <View style={styles.trustCard}>
          <ShieldCheck size={28} color={PRIMARY} />

          <View style={styles.trustContent}>
            <Text style={styles.trustTitle}>
              Berbagi dengan lebih aman
            </Text>

            <Text style={styles.trustDescription}>
              Akses peminjaman diperuntukkan bagi
              mahasiswa yang telah terverifikasi.
            </Text>
          </View>
        </View>

        <Text style={styles.footer}>
          Dari mahasiswa, untuk mahasiswa.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },

  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 20,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  brand: {
    fontFamily: FONTS.extraBold,
    fontSize: 23,
    color: PRIMARY,
    letterSpacing: -1,
  },

  brandDot: {
    color: "#8CBF43",
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 4,
  },

  locationText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: MUTED,
  },

  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: ACCENT,
    alignItems: "center",
    justifyContent: "center",
  },

  greeting: {
    gap: 5,
  },

  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  greetingTitle: {
    flexShrink: 1,
    fontFamily: FONTS.extraBold,
    fontSize: 26,
    letterSpacing: -0.8,
    color: TEXT,
  },

  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: MUTED,
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    minHeight: 54,
    paddingHorizontal: 16,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 15,
  },

  searchPlaceholder: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: MUTED,
  },

  banner: {
    borderRadius: 22,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    gap: 8,
  },

  bannerContent: {
    flex: 1,
    gap: 10,
  },

  bannerLabel: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    letterSpacing: 0.8,
    color: ACCENT,
  },

  bannerTitle: {
    fontFamily: FONTS.extraBold,
    fontSize: 24,
    lineHeight: 32,
    color: COLORS.surface,
  },

  bannerDescription: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    lineHeight: 20,
    color: "#E3F0E6",
  },

  bannerButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: ACCENT,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    marginTop: 4,
  },

  bannerButtonText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: PRIMARY,
  },

  bannerIllustration: {
    width: 82,
    height: 100,
    alignItems: "center",
    justifyContent: "center",
  },

  section: {
    gap: 16,
  },

  sectionTitle: {
    fontFamily: FONTS.bold,
    fontSize: 19,
    color: TEXT,
  },

  categoryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },

  categoryItem: {
    flex: 1,
    alignItems: "center",
    gap: 9,
  },

  categoryIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },

  categoryText: {
    fontFamily: FONTS.semiBold,
    fontSize: 11,
    color: TEXT,
    textAlign: "center",
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  seeAll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },

  seeAllText: {
    fontFamily: FONTS.semiBold,
    fontSize: 11,
    color: PRIMARY,
  },

  emptyCard: {
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 24,
    gap: 10,
  },

  emptyIcon: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    fontFamily: FONTS.bold,
    fontSize: 15,
    color: TEXT,
  },

  emptyDescription: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    lineHeight: 20,
    color: MUTED,
    textAlign: "center",
  },

  outlineButton: {
    borderWidth: 1,
    borderColor: PRIMARY,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
    marginTop: 4,
  },

  outlineButtonText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: PRIMARY,
  },

  trustCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 16,
    borderRadius: 16,
    backgroundColor: COLORS.primarySoft,
  },

  trustContent: {
    flex: 1,
    gap: 4,
  },

  trustTitle: {
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: PRIMARY,
  },

  trustDescription: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    lineHeight: 18,
    color: PRIMARY,
  },

  footer: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: MUTED,
    textAlign: "center",
  },

  itemGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },

  itemGridCell: {
    width: "48%",
  },
});
