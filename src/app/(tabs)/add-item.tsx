
import {
  StyleSheet,
  Text,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { PackagePlus } from "lucide-react-native";

export default function AddItemScreen() {
  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <Text style={styles.title}>
        Tambah barang
      </Text>

      <Text style={styles.subtitle}>
        Bagikan barang yang bisa dipinjam
        oleh teman kampus.
      </Text>

      <View style={styles.empty}>
        <View style={styles.iconContainer}>
          <PackagePlus size={48} color="#167D57" />
        </View>

        <Text style={styles.emptyTitle}>
          Publikasikan barang
        </Text>

        <Text style={styles.description}>
          Formulir publikasi barang akan
          diintegrasikan pada tahap berikutnya.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F9F3",
    padding: 20,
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
    lineHeight: 21,
    color: "#64748B",
  },

  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
  },

  iconContainer: {
    width: 100,
    height: 100,
    borderRadius: 30,
    backgroundColor: "#DDF4A5",
    alignItems: "center",
    justifyContent: "center",
  },

  emptyTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 18,
    color: "#192D24",
  },

  description: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 13,
    lineHeight: 22,
    color: "#64748B",
    textAlign: "center",
    paddingHorizontal: 20,
  },
});
