import {
  useCallback,
  useState,
} from "react";

import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  useFocusEffect,
  useRouter,
} from "expo-router";

import {
  SafeAreaView,
} from "react-native-safe-area-context";

import {
  ClipboardList,
  Inbox,
  RefreshCw,
} from "lucide-react-native";

import {
  useAuth,
} from "../../providers/AuthProvider";

import {
  borrowingService,
} from "../../services/borrowing.service";

import type {
  BorrowingWithItem,
} from "../../types/borrowing";

import BorrowingCard from
  "../../components/borrowing/BorrowingCard";

type Tab = "borrower" | "owner";
type Filter = "ongoing" | "history";
const isHistory = (item: BorrowingWithItem) => ["completed", "rejected", "cancelled"].includes(item.status);

const PRIMARY = "#167D57";

export default function ActivityScreen() {
  const router = useRouter();

  const { session } = useAuth();

  const [tab, setTab] =
    useState<Tab>("borrower");

  const [filter, setFilter] = useState<Filter>("ongoing");

  const [myBorrowings, setMyBorrowings] =
    useState<BorrowingWithItem[]>([]);

  const [incoming, setIncoming] =
    useState<BorrowingWithItem[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [refreshing, setRefreshing] =
    useState(false);

  const [error, setError] =
    useState("");

  const [retry, setRetry] =
    useState(0);

  useFocusEffect(
    useCallback(() => {
      let cancelled = false;

      async function load() {
        setLoading(true);
        setError("");

        try {
          const [mine, requests] =
            await Promise.all([
              borrowingService.getMyBorrowings(),
              borrowingService.getIncomingRequests(),
            ]);

          if (cancelled) return;

          setMyBorrowings(mine);
          setIncoming(requests);
        } catch (e) {
          if (!cancelled) {
            setMyBorrowings([]);
            setIncoming([]);

            setError(
              e instanceof Error
                ? e.message
                : "Gagal memuat aktivitas.",
            );
          }
        } finally {
          if (!cancelled) {
            setLoading(false);
            setRefreshing(false);
          }
        }
      }

      void load();

      return () => {
        cancelled = true;
      };
    }, [retry, session?.user.id]),
  );

  const roleData =
    tab === "borrower"
      ? myBorrowings
      : incoming;

  const data = roleData.filter(item => filter === "history" ? isHistory(item) : !isHistory(item));

  const pendingCount =
    incoming.filter(
      (item) => item.status === "pending" || item.status === "return_requested",
    ).length;

  function refresh() {
    setRefreshing(true);
    setRetry((n) => n + 1);
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <Text style={styles.title}>
        Aktivitas
      </Text>

      <Text style={styles.subtitle}>
        Pantau dan kelola peminjaman barangmu.
      </Text>

      <View style={styles.tabs}>
        <Pressable
          onPress={() =>
            setTab("borrower")
          }
          style={[
            styles.tab,
            tab === "borrower" &&
              styles.activeTab,
          ]}
        >
          <Text
            style={[
              styles.tabText,
              tab === "borrower" &&
                styles.activeText,
            ]}
          >
            Peminjaman saya
          </Text>
        </Pressable>

        <Pressable
          onPress={() =>
            setTab("owner")
          }
          style={[
            styles.tab,
            tab === "owner" &&
              styles.activeTab,
          ]}
        >
          <Text
            style={[
              styles.tabText,
              tab === "owner" &&
                styles.activeText,
            ]}
          >
            Permintaan masuk
            {pendingCount > 0
              ? ` (${pendingCount})`
              : ""}
          </Text>
        </Pressable>
      </View>

      <View style={[styles.tabs, { marginTop: 0, marginBottom: 14 }]}>
        {(["ongoing", "history"] as const).map(value => (
          <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: filter === value }} onPress={() => setFilter(value)} style={[styles.tab, filter === value && styles.activeTab]}>
            <Text style={[styles.tabText, filter === value && styles.activeText]}>{value === "ongoing" ? "Berlangsung" : "Riwayat"} ({roleData.filter(item => value === "history" ? isHistory(item) : !isHistory(item)).length})</Text>
          </Pressable>
        ))}
      </View>

      {loading && !refreshing ? (
        <View style={styles.center}>
          <ActivityIndicator
            size="large"
            color={PRIMARY}
          />
        </View>
      ) : error ? (
        <View style={styles.center}>
          <RefreshCw
            size={42}
            color={PRIMARY}
          />

          <Text style={styles.emptyTitle}>
            Gagal memuat aktivitas
          </Text>

          <Text style={styles.subtitle}>
            {error}
          </Text>

          <Pressable
            onPress={refresh}
            style={styles.button}
          >
            <Text style={styles.buttonText}>
              Coba lagi
            </Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          refreshing={refreshing}
          onRefresh={refresh}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.list,
            data.length === 0 &&
              { flexGrow: 1 },
          ]}
          renderItem={({ item }) => (
            <BorrowingCard
              borrowing={item}
              onPress={() =>
                router.push({
                  pathname: "/borrowing/[id]",
                  params: { id: item.id },
                })
              }
            />
          )}
          ListEmptyComponent={
            <View style={styles.center}>
              {tab === "borrower" ? (
                <ClipboardList
                  size={64}
                  color={PRIMARY}
                />
              ) : (
                <Inbox
                  size={64}
                  color={PRIMARY}
                />
              )}

              <Text style={styles.emptyTitle}>
                {filter === "history" ? "Belum ada riwayat" : tab === "borrower"
                  ? "Belum ada peminjaman"
                  : "Belum ada permintaan"}
              </Text>

              <Text
                style={[
                  styles.subtitle,
                  { textAlign: "center" },
                ]}
              >
                {filter === "history" ? "Transaksi selesai, ditolak, atau dibatalkan akan muncul di sini." : tab === "borrower"
                  ? "Temukan barang yang kamu butuhkan di katalog."
                  : "Permintaan peminjaman barangmu akan muncul di sini."}
              </Text>

              {tab === "borrower" && filter === "ongoing" && (
                <Pressable
                  style={styles.button}
                  onPress={() =>
                    router.push("/explore")
                  }
                >
                  <Text
                    style={styles.buttonText}
                  >
                    Jelajahi barang
                  </Text>
                </Pressable>
              )}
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
    lineHeight: 21,
    color: "#64748B",
  },
  tabs: {
    flexDirection: "row",
    backgroundColor: "#E7F0E5",
    borderRadius: 14,
    padding: 4,
    gap: 4,
    marginVertical: 20,
  },
  tab: {
    flex: 1,
    minHeight: 46,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  activeTab: {
    backgroundColor: PRIMARY,
  },
  tabText: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 11,
    color: "#64748B",
    textAlign: "center",
  },
  activeText: {
    color: "#FFFFFF",
  },
  list: {
    gap: 14,
    paddingBottom: 24,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    gap: 14,
  },
  emptyTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 18,
    color: "#192D24",
    textAlign: "center",
  },
  button: {
    backgroundColor: PRIMARY,
    paddingHorizontal: 24,
    paddingVertical: 15,
    borderRadius: 14,
  },
  buttonText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 13,
    color: "#FFFFFF",
  },
});
