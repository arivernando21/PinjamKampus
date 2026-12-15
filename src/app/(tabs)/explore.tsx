import { COLORS } from "../../constants/colors";
import { FONTS } from "../../constants/typography";
import { useMemo, useState } from "react";

import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useLocalSearchParams, useRouter } from "expo-router";

import { SafeAreaView } from "react-native-safe-area-context";

import { Clock, MapPin, PackageSearch, Search, X } from "lucide-react-native";

import ItemCard from "../../components/items/ItemCard";

import LocationCard from "../../components/items/LocationCard";

import { useItemCatalog } from "../../hooks/useItemCatalog";

import { useUserLocation } from "../../hooks/useUserLocation";

import { getNearbyItems } from "../../utils/item-recommendation";

import { ITEM_CATEGORIES } from "../../types/item";

const PRIMARY = COLORS.primary;

const CATEGORIES = ["Semua", ...ITEM_CATEGORIES];

type SortMode = "latest" | "nearest";

export default function ExploreScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    category?: string;
    sort?: string;
  }>();

  const [search, setSearch] = useState("");

  const category =
    typeof params.category === "string" && CATEGORIES.includes(params.category)
      ? params.category
      : "Semua";

  const sortMode: SortMode = params.sort === "nearest" ? "nearest" : "latest";

  const { items, loading, refreshing, error, refresh } = useItemCatalog();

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

    return getNearbyItems(items, coordinates);
  }, [items, coordinates]);

  const distanceById = useMemo(() => {
    return new Map(nearbyItems.map((item) => [item.id, item.distanceLabel]));
  }, [nearbyItems]);

  const effectiveNearest = sortMode === "nearest" && coordinates !== null;

  const filteredItems = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    const source = effectiveNearest ? nearbyItems : items;

    return source.filter((item) => {
      const matchesCategory =
        category === "Semua" || item.category === category;

      const matchesSearch =
        item.name.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword);

      return matchesCategory && matchesSearch;
    });
  }, [items, nearbyItems, effectiveNearest, search, category]);

  function clearFilters() {
    setSearch("");

    router.setParams({
      category: "Semua",
    });
  }

  function handleSort(mode: SortMode) {
    router.setParams({
      sort: mode,
    });
  }

  function handleClearLocation() {
    clearLocation();
    handleSort("latest");
  }

  return (
    <SafeAreaView style={styles.container} edges={["top", "left", "right"]}>
      <Text style={styles.title}>Jelajahi barang</Text>

      <Text style={styles.subtitle}>
        Temukan kebutuhan kuliah dari teman kampus.
      </Text>

      <View style={styles.searchBox}>
        <Search size={21} color={COLORS.textSecondary} />

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Cari barang..."
          accessibilityLabel="Cari barang"
          placeholderTextColor={COLORS.textMuted}
          style={styles.input}
          autoCorrect={false}
          returnKeyType="search"
        />

        {search.length > 0 && (
          <Pressable
            onPress={() => setSearch("")}
            hitSlop={10}
            accessibilityLabel="Hapus pencarian"
            accessibilityRole="button"
          >
            <X size={19} color={COLORS.textSecondary} />
          </Pressable>
        )}
      </View>

      <View>
        <ScrollView
          horizontal
          keyboardShouldPersistTaps="handled"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categories}
        >
          {CATEGORIES.map((item) => (
            <Pressable
              key={item}
              accessibilityRole="button"
              accessibilityState={{ selected: category === item }}
              onPress={() => {
                router.setParams({
                  category: item,
                });
              }}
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
        </ScrollView>
      </View>

      <View style={styles.sortContainer}>
        <Text style={styles.sortLabel}>Urutkan:</Text>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: sortMode === "latest" }}
          onPress={() => handleSort("latest")}
          style={[
            styles.sortButton,
            sortMode === "latest" && styles.activeSortButton,
          ]}
        >
          <Clock
            size={15}
            color={sortMode === "latest" ? PRIMARY : COLORS.textSecondary}
          />

          <Text
            style={[
              styles.sortText,
              sortMode === "latest" && styles.activeSortText,
            ]}
          >
            Terbaru
          </Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: sortMode === "nearest" }}
          onPress={() => handleSort("nearest")}
          style={[
            styles.sortButton,
            sortMode === "nearest" && styles.activeSortButton,
          ]}
        >
          <MapPin
            size={15}
            color={sortMode === "nearest" ? PRIMARY : COLORS.textSecondary}
          />

          <Text
            style={[
              styles.sortText,
              sortMode === "nearest" && styles.activeSortText,
            ]}
          >
            Terdekat
          </Text>
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.empty}>
          <ActivityIndicator size="large" color={PRIMARY} />

          <Text style={styles.subtitle}>Memuat katalog barang...</Text>
        </View>
      ) : error ? (
        <View style={styles.empty}>
          <PackageSearch size={48} color={PRIMARY} />

          <Text accessibilityLiveRegion="polite" style={styles.emptyTitle}>Katalog gagal dimuat</Text>

          <Text style={styles.emptyDescription}>{error}</Text>

          <Pressable
            style={styles.button}
            onPress={() => void refresh()}
            disabled={refreshing}
          >
            <Text style={styles.buttonText}>
              {refreshing ? "Memuat..." : "Coba lagi"}
            </Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          initialNumToRender={8}
          maxToRenderPerBatch={8}
          windowSize={7}
          keyExtractor={(item) => item.id}
          numColumns={2}
          refreshing={refreshing}
          onRefresh={() => void refresh()}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.listRow}
          ListHeaderComponent={
            <View>
              {sortMode === "nearest" && (
                <View style={styles.locationSection}>
                  <LocationCard
                    status={locationStatus}
                    error={locationError}
                    canAskAgain={canAskAgain}
                    onRequest={() => void requestLocation()}
                    onClear={handleClearLocation}
                  />

                  {!coordinates && (
                    <Text style={styles.locationNote}>
                      Lokasi belum tersedia. Barang sementara diurutkan
                      berdasarkan publikasi terbaru.
                    </Text>
                  )}

                  {coordinates && (
                    <Text style={styles.locationNote}>
                      Jarak merupakan perkiraan garis lurus ke titik
                      pengambilan.
                    </Text>
                  )}
                </View>
              )}

              <View style={styles.resultHeader}>
                <Text style={styles.resultCount}>
                  {filteredItems.length} barang tersedia
                </Text>

                {effectiveNearest && (
                  <Text style={styles.nearbyLabel}>Paling dekat dahulu</Text>
                )}
              </View>
            </View>
          }
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <ItemCard
                item={item}
                imageUrl={item.imageUrl}
                distanceLabel={
                  effectiveNearest ? distanceById.get(item.id) : undefined
                }
                onPress={() =>
                  router.push({
                    pathname: "/item/[id]",
                    params: {
                      id: item.id,
                    },
                  })
                }
              />
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyList}>
              <PackageSearch size={58} color={PRIMARY} />

              <Text style={styles.emptyTitle}>
                {items.length === 0
                  ? "Belum ada barang"
                  : "Barang tidak ditemukan"}
              </Text>

              <Text style={styles.emptyDescription}>
                {items.length === 0
                  ? "Jadilah yang pertama berbagi barang dengan teman kampus."
                  : "Coba kata kunci atau kategori yang berbeda."}
              </Text>

              <Pressable
                style={styles.button}
                onPress={
                  items.length === 0
                    ? () => router.push("/add-item")
                    : clearFilters
                }
              >
                <Text style={styles.buttonText}>
                  {items.length === 0 ? "Tambahkan barang" : "Reset pencarian"}
                </Text>
              </Pressable>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 20,
    paddingTop: 16,
  },

  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 26,
    color: COLORS.textPrimary,
    marginBottom: 8,
  },

  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 21,
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 54,
    marginVertical: 16,
  },

  input: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textPrimary,
  },

  categories: {
    gap: 8,
    paddingBottom: 8,
  },

  chip: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },

  activeChip: {
    backgroundColor: PRIMARY,
    borderColor: PRIMARY,
  },

  chipText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  activeChipText: {
    color: COLORS.surface,
  },

  sortContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
    marginBottom: 10,
  },

  sortLabel: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textSecondary,
    marginRight: 2,
  },

  sortButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },

  activeSortButton: {
    backgroundColor: COLORS.primarySoft,
    borderColor: PRIMARY,
  },

  sortText: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  activeSortText: {
    color: PRIMARY,
  },

  locationSection: {
    marginTop: 4,
    marginBottom: 10,
    gap: 8,
  },

  locationNote: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    lineHeight: 17,
    color: COLORS.textSecondary,
  },

  resultHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 12,
    marginBottom: 16,
  },

  resultCount: {
    fontFamily: FONTS.medium,
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  nearbyLabel: {
    fontFamily: FONTS.semiBold,
    fontSize: 12,
    color: PRIMARY,
  },

  listContent: {
    flexGrow: 1,
    paddingBottom: 24,
  },

  listRow: {
    gap: 12,
    marginBottom: 12,
  },

  cardWrapper: {
    flex: 1,
    maxWidth: "50%",
  },

  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 14,
  },

  emptyList: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 55,
    gap: 14,
  },

  emptyTitle: {
    fontFamily: FONTS.bold,
    fontSize: 18,
    color: COLORS.textPrimary,
    textAlign: "center",
  },

  emptyDescription: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 21,
    textAlign: "center",
  },

  button: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 12,
  },

  buttonText: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    color: COLORS.surface,
  },
});
