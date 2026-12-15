import { RADIUS } from "../../constants/spacing";
import { FONTS, FONT_SIZE } from "../../constants/typography";
import { COLORS } from "../../constants/colors";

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

const PRIMARY = COLORS.primary;
const TEXT = COLORS.textPrimary;
const MUTED = COLORS.textSecondary;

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
    // Keep retry/account changes as intentional reload triggers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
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
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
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
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },

  headerText: {
    flex: 1,
    gap: 4,
  },

  title: {
    fontFamily: FONTS.bold,
    fontSize: FONT_SIZE.button,
    color: TEXT,
  },

  subtitle: {
    fontFamily: FONTS.regular,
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
    fontFamily: FONTS.bold,
    fontSize: 13,
    color: PRIMARY,
  },

  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    backgroundColor: "#FFFBEB",
    borderRadius: RADIUS.md,
  },

  rating: {
    fontFamily: FONTS.extraBold,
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
    fontFamily: FONTS.extraBold,
    fontSize: 24,
    color: PRIMARY,
  },

  statLabel: {
    fontFamily: FONTS.medium,
    fontSize: FONT_SIZE.xs,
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
    fontFamily: FONTS.regular,
    fontSize: 11,
    lineHeight: 17,
    color: PRIMARY,
  },
});
