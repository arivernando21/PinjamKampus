
import { useCallback, useState } from "react";

import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useFocusEffect } from "expo-router";

import {
  Star,
  ShieldCheck,
  PackageCheck,
} from "lucide-react-native";

import { trustService } from "../../services/trust.service";

type Reputation = Awaited<
  ReturnType<typeof trustService.getUserReputation>
>;

type ReputationCardProps = {
  userId: string;
};

const PRIMARY = "#167D57";
const TEXT = "#192D24";
const MUTED = "#64748B";

export default function ReputationCard({
  userId,
}: ReputationCardProps) {
  const [reputation, setReputation] =
    useState<Reputation | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [retry, setRetry] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let active = true;

      async function loadReputation() {
        setLoading(true);
        setError(null);
        setReputation(null);

        try {
          const result =
            await trustService.getUserReputation(
              userId,
            );

          if (active) {
            setReputation(result);
          }
        } catch (err) {
          if (active) {
            setError(
              err instanceof Error
                ? err.message
                : "Gagal memuat reputasi.",
            );
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      }

      void loadReputation();

      return () => {
        active = false;
      };
    }, [userId, retry]),
  );

  const statistics = reputation
    ? [
        {
          label: "Transaksi selesai",
          value: reputation.completed_transactions,
        },
        {
          label: "Sebagai peminjam",
          value: reputation.completed_as_borrower,
        },
        {
          label: "Sebagai pemilik",
          value: reputation.completed_as_owner,
        },
      ]
    : [];

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.iconContainer}>
          <ShieldCheck size={24} color={PRIMARY} />
        </View>

        <View style={styles.headerText}>
          <Text style={styles.title}>
            Community Trust Profile
          </Text>

          <Text style={styles.subtitle}>
            Reputasi dalam komunitas kampus
          </Text>
        </View>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={PRIMARY}
          style={styles.loading}
        />
      ) : error || !reputation ? (
        <View style={styles.errorContainer}>
          <Text style={styles.subtitle}>
            {error ?? "Reputasi tidak tersedia."}
          </Text>

          <Pressable
            onPress={() => setRetry((v) => v + 1)}
          >
            <Text style={styles.retry}>
              Coba lagi
            </Text>
          </Pressable>
        </View>
      ) : (
        <>
          <View style={styles.ratingContainer}>
            <Star
              size={32}
              color="#EAB308"
              fill={
                reputation.average_rating === null
                  ? "transparent"
                  : "#EAB308"
              }
            />

            <View style={styles.headerText}>
              <Text style={styles.rating}>
                {reputation.average_rating === null
                  ? "Belum ada ulasan"
                  : Number(
                      reputation.average_rating,
                    ).toFixed(1)}
              </Text>

              <Text style={styles.subtitle}>
                {reputation.total_reviews} ulasan
                diterima
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.statistics}>
            {statistics.map((stat) => (
              <View
                key={stat.label}
                style={styles.statistic}
              >
                <Text style={styles.statValue}>
                  {stat.value}
                </Text>

                <Text style={styles.statLabel}>
                  {stat.label}
                </Text>
              </View>
            ))}
          </View>

          <View style={styles.info}>
            <PackageCheck
              size={18}
              color={PRIMARY}
            />

            <Text style={styles.infoText}>
              Reputasi dihitung berdasarkan ulasan
              dan transaksi yang telah selesai.
            </Text>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#DCE5DC",
    padding: 16,
    gap: 16,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  iconContainer: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: "#E7F0E5",
    alignItems: "center",
    justifyContent: "center",
  },

  headerText: {
    flex: 1,
    gap: 4,
  },

  title: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 15,
    color: TEXT,
  },

  subtitle: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 12,
    color: MUTED,
    lineHeight: 19,
  },

  loading: {
    paddingVertical: 24,
  },

  errorContainer: {
    gap: 10,
  },

  retry: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 13,
    color: PRIMARY,
  },

  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    backgroundColor: "#FFFBEB",
    borderRadius: 14,
  },

  rating: {
    fontFamily: "PlusJakartaSans_800ExtraBold",
    fontSize: 22,
    color: TEXT,
  },

  divider: {
    height: 1,
    backgroundColor: "#E2E8F0",
  },

  statistics: {
    flexDirection: "row",
    gap: 8,
  },

  statistic: {
    flex: 1,
    alignItems: "center",
    gap: 6,
  },

  statValue: {
    fontFamily: "PlusJakartaSans_800ExtraBold",
    fontSize: 24,
    color: PRIMARY,
  },

  statLabel: {
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 10,
    lineHeight: 16,
    color: MUTED,
    textAlign: "center",
  },

  info: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F0F7EF",
    borderRadius: 12,
    padding: 12,
  },

  infoText: {
    flex: 1,
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 11,
    lineHeight: 17,
    color: PRIMARY,
  },
});
