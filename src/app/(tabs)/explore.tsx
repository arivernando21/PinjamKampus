
import { useEffect, useState } from "react";

import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import { useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  Search,
  PackageSearch,
} from "lucide-react-native";

const PRIMARY = "#167D57";

const CATEGORIES = [
  "Semua",
  "Akademik",
  "Elektronik",
  "Buku",
  "Lainnya",
];

export default function ExploreScreen() {
  const params =
    useLocalSearchParams<{ category?: string }>();

  const [search, setSearch] = useState("");

  const [category, setCategory] = useState("Semua");

  useEffect(() => {
    if (
      params.category &&
      CATEGORIES.includes(params.category)
    ) {
      setCategory(params.category);
    }
  }, [params.category]);

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <Text style={styles.title}>Jelajahi barang</Text>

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
        />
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
              onPress={() => setCategory(item)}
              style={[
                styles.chip,
                category === item && styles.activeChip,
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

      <View style={styles.empty}>
        <PackageSearch size={64} color={PRIMARY} />

        <Text style={styles.emptyTitle}>
          Belum ada barang
        </Text>

        <Text style={styles.subtitle}>
          Katalog barang akan tersedia setelah
          fitur publikasi barang terhubung.
        </Text>
      </View>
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

  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 14,
  },

  emptyTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 18,
    color: "#192D24",
  },
});
