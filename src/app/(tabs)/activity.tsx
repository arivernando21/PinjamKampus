
import { useState } from "react";

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";

import { ClipboardList } from "lucide-react-native";

type ActivityTab = "borrowing" | "requests";

export default function ActivityScreen() {
  const [tab, setTab] =
    useState<ActivityTab>("borrowing");

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <Text style={styles.title}>Aktivitas saya</Text>

      <Text style={styles.subtitle}>
        Pantau seluruh aktivitas peminjamanmu.
      </Text>

      <View style={styles.tabs}>
        <Pressable
          onPress={() => setTab("borrowing")}
          style={[
            styles.tab,
            tab === "borrowing" && styles.activeTab,
          ]}
        >
          <Text
            style={[
              styles.tabText,
              tab === "borrowing" &&
                styles.activeTabText,
            ]}
          >
            Peminjaman
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setTab("requests")}
          style={[
            styles.tab,
            tab === "requests" && styles.activeTab,
          ]}
        >
          <Text
            style={[
              styles.tabText,
              tab === "requests" &&
                styles.activeTabText,
            ]}
          >
            Permintaan masuk
          </Text>
        </Pressable>
      </View>

      <View style={styles.empty}>
        <ClipboardList
          size={60}
          color="#167D57"
          strokeWidth={1.5}
        />

        <Text style={styles.emptyTitle}>
          {tab === "borrowing"
            ? "Belum ada peminjaman"
            : "Belum ada permintaan"}
        </Text>

        <Text style={styles.description}>
          {tab === "borrowing"
            ? "Aktivitas peminjamanmu akan muncul di sini."
            : "Permintaan dari mahasiswa lain akan muncul di sini."}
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
    color: "#64748B",
    lineHeight: 21,
  },

  tabs: {
    flexDirection: "row",
    padding: 5,
    borderRadius: 14,
    backgroundColor: "#E7F0E5",
    marginTop: 24,
    gap: 5,
  },

  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 10,
  },

  activeTab: {
    backgroundColor: "#167D57",
  },

  tabText: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 11,
    color: "#64748B",
  },

  activeTabText: {
    color: "#FFFFFF",
  },

  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 14,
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
  },
});
