
import {
  useEffect,
  useMemo,
  useState,
} from "react";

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

import {
  useLocalSearchParams,
  useRouter,
} from "expo-router";

import { SafeAreaView } from "react-native-safe-area-context";

import {
  Search,
  PackageSearch,
  X,
} from "lucide-react-native";

import ItemCard from "../../components/items/ItemCard";

import { useItemCatalog } from "../../hooks/useItemCatalog";

import { ITEM_CATEGORIES } from "../../types/item";

const PRIMARY = "#167D57";

const CATEGORIES = [
  "Semua",
  ...ITEM_CATEGORIES,
];

export default function ExploreScreen() {
  const router = useRouter();

  const params =
    useLocalSearchParams<{ category?: string }>();

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Semua");

  const {
    items,
    loading,
    refreshing,
    error,
    refresh,
  } = useItemCatalog();

  useEffect(() => {
    if (
      params.category &&
      CATEGORIES.includes(params.category)
    ) {
      setCategory(params.category);
    } else {
      setCategory("Semua");
    }
  }, [params.category]);

  const filteredItems = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesCategory =
        category === "Semua" ||
        item.category === category;

      const matchesSearch =
        item.name.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword);

      return matchesCategory && matchesSearch;
    });
  }, [items, search, category]);

  function clearFilters() {
    setSearch("");
    setCategory("Semua");
    router.setParams({ category: "Semua" });
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <Text style={styles.title}>
        Jelajahi barang
      </Text>

      <Text style={styles.subtitle}>
        Temukan kebutuhan kuliah dari teman kampus.
      </Text>

      <View style={styles.searchBox}>
        <Search size={21} color="#64748B" />

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Cari barang..."
          placeholderTextColor="#94A3B8"
          style={styles.input}
          autoCorrect={false}
          returnKeyType="search"
        />

        {search.length > 0 && (
          <Pressable
            onPress={() => setSearch("")}
            hitSlop={10}
            accessibilityLabel="Hapus pencarian"
          >
            <X size={19} color="#64748B" />
          </Pressable>
        )}
      </View>

      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categories}
        >
          {CATEGORIES.map((item) => (
            <Pressable
              key={item}
              onPress={() => {
                setCategory(item);
                router.setParams({ category: item });
              }}
              style={[
                styles.chip,
                category === item &&
                  styles.activeChip,
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  category === item &&
                    styles.activeChipText,
                ]}
              >
                {item}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <View style={styles.empty}>
          <ActivityIndicator
            size="large"
            color={PRIMARY}
          />

          <Text style={styles.subtitle}>
            Memuat katalog barang...
          </Text>
        </View>
      ) : error ? (
        <View style={styles.empty}>
          <PackageSearch
            size={48}
            color={PRIMARY}
          />

          <Text style={styles.emptyTitle}>
            Katalog gagal dimuat
          </Text>

          <Text style={styles.emptyDescription}>
            {error}
          </Text>

          <Pressable
            style={styles.button}
            onPress={() => void refresh()}
            disabled={refreshing}
          >
            <Text style={styles.buttonText}>
              {refreshing
                ? "Memuat..."
                : "Coba lagi"}
            </Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          numColumns={2}
          refreshing={refreshing}
          onRefresh={() => void refresh()}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.listRow}
          ListHeaderComponent={
            <Text style={styles.resultCount}>
              {filteredItems.length} barang tersedia
            </Text>
          }
          renderItem={({ item }) => (
            <View style={styles.cardWrapper}>
              <ItemCard
                item={item}
                imageUrl={item.imageUrl}
                onPress={() =>
                  router.push({
                    pathname: "/item/[id]",
                    params: { id: item.id },
                  })
                }
              />
            </View>
          )}
          ListEmptyComponent={
            <View style={styles.emptyList}>
              <PackageSearch
                size={58}
                color={PRIMARY}
              />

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
                  {items.length === 0
                    ? "Tambahkan barang"
                    : "Reset pencarian"}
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
    backgroundColor: "#F7F9F3",
    paddingHorizontal: 20,
    paddingTop: 20,
  },

  title: {
    fontFamily: "PlusJakartaSans_800ExtraBold",
    fontSize: 26,
    color: "#192D24",
    marginBottom: 8,
  },

  subtitle: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 13,
    color: "#64748B",
    lineHeight: 21,
  },

  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE5DC",
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 54,
    marginVertical: 20,
  },

  input: {
    flex: 1,
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 14,
    color: "#192D24",
  },

  categories: {
    gap: 8,
    paddingBottom: 8,
  },

  chip: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE5DC",
  },

  activeChip: {
    backgroundColor: PRIMARY,
    borderColor: PRIMARY,
  },

  chipText: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 12,
    color: "#64748B",
  },

  activeChipText: {
    color: "#FFFFFF",
  },

  resultCount: {
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 12,
    color: "#64748B",
    marginTop: 12,
    marginBottom: 16,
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
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 18,
    color: "#192D24",
    textAlign: "center",
  },

  emptyDescription: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 13,
    color: "#64748B",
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
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 12,
    color: "#FFFFFF",
  },
});
