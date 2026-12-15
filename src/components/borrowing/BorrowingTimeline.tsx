import { RADIUS } from "../../constants/spacing";
import { FONTS, FONT_SIZE } from "../../constants/typography";
import { COLORS } from "../../constants/colors";

import {
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  Check,
  Circle,
  History,
  X,
} from "lucide-react-native";

import {
  formatBorrowingTimestamp,
} from "../../utils/borrowing-date";

const PRIMARY = COLORS.primary;
const TEXT = COLORS.textPrimary;
const MUTED = COLORS.textSecondary;
const BORDER = COLORS.cardBorder;
const DANGER = "#B91C1C";

type BorrowingTimelineProps = {
  borrowing: {
    status: string;
    created_at: string;
    approved_at?: string | null;
    rejected_at?: string | null;
    cancelled_at?: string | null;
    picked_up_at?: string | null;
    return_requested_at?: string | null;
    completed_at?: string | null;
    rejection_reason?: string | null;
  };
};

type TimelineEvent = {
  key: string;
  title: string;
  description: string;
  timestamp?: string | null;
  tone: "success" | "danger" | "pending";
};

export default function BorrowingTimeline({
  borrowing,
}: BorrowingTimelineProps) {
  const {
    status,
    created_at,
    approved_at,
    rejected_at,
    cancelled_at,
    picked_up_at,
    return_requested_at,
    completed_at,
    rejection_reason,
  } = borrowing;

  const events: TimelineEvent[] = [
    {
      key: "created",
      title: "Pengajuan dikirim",
      description:
        "Peminjam mengirim permintaan dan menyetujui perjanjian digital.",
      timestamp: created_at,
      tone: created_at
        ? "success"
        : "pending",
    },
  ];

  if (status === "rejected") {
    events.push({
      key: "rejected",
      title: "Pengajuan ditolak",
      description:
        rejection_reason ||
        "Pemilik menolak permintaan peminjaman.",
      timestamp: rejected_at,
      tone: "danger",
    });
  } else if (status === "cancelled") {
    events.push({
      key: "cancelled",
      title: "Pengajuan dibatalkan",
      description:
        "Peminjam membatalkan permintaan peminjaman.",
      timestamp: cancelled_at,
      tone: "danger",
    });
  } else {
    events.push(
      {
        key: "approved",
        title: "Disetujui pemilik",
        description:
          "Pemilik menyetujui permintaan peminjaman.",
        timestamp: approved_at,
        tone: approved_at
          ? "success"
          : "pending",
      },
      {
        key: "pickup",
        title: "Barang diterima",
        description:
          "Peminjam mengonfirmasi pengambilan barang.",
        timestamp: picked_up_at,
        tone: picked_up_at
          ? "success"
          : "pending",
      },
      {
        key: "return_requested",
        title: "Pengembalian diajukan",
        description:
          "Peminjam mengajukan pengembalian barang.",
        timestamp: return_requested_at,
        tone: return_requested_at
          ? "success"
          : "pending",
      },
      {
        key: "completed",
        title: "Transaksi selesai",
        description:
          "Pemilik mengonfirmasi pengembalian barang.",
        timestamp: completed_at,
        tone: completed_at
          ? "success"
          : "pending",
      },
    );
  }

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <History
            size={23}
            color={PRIMARY}
          />
        </View>

        <View style={styles.headerText}>
          <Text style={styles.heading}>
            Timeline transaksi
          </Text>

          <Text style={styles.subtitle}>
            Riwayat aktivitas peminjaman
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      {events.map((event, index) => {
        const isLast =
          index === events.length - 1;

        const isSuccess =
          event.tone === "success";

        const isDanger =
          event.tone === "danger";

        const isPending =
          event.tone === "pending";

        const color = isSuccess
          ? PRIMARY
          : isDanger
            ? DANGER
            : "#94A3B8";

        const background = isSuccess
          ? "#E7F0E5"
          : isDanger
            ? "#FEE2E2"
            : "#F1F5F9";

        const nextEvent =
          events[index + 1];

        const lineColor =
          isSuccess &&
          nextEvent?.tone === "success"
            ? PRIMARY
            : "#E2E8F0";

        return (
          <View
            key={event.key}
            style={styles.eventRow}
          >
            <View style={styles.markerColumn}>
              <View
                style={[
                  styles.marker,
                  {
                    backgroundColor:
                      background,
                  },
                ]}
              >
                {isSuccess ? (
                  <Check
                    size={15}
                    color={color}
                    strokeWidth={2.5}
                  />
                ) : isDanger ? (
                  <X
                    size={15}
                    color={color}
                    strokeWidth={2.5}
                  />
                ) : (
                  <Circle
                    size={12}
                    color={color}
                  />
                )}
              </View>

              {!isLast && (
                <View
                  style={[
                    styles.connector,
                    {
                      backgroundColor:
                        lineColor,
                    },
                  ]}
                />
              )}
            </View>

            <View
              style={[
                styles.eventContent,
                !isLast &&
                  styles.eventSpacing,
              ]}
            >
              <Text
                style={[
                  styles.eventTitle,
                  isPending && {
                    color: COLORS.textMuted,
                  },
                  isDanger && {
                    color: DANGER,
                  },
                ]}
              >
                {event.title}
              </Text>

              <Text style={styles.timestamp}>
                {event.timestamp
                  ? formatBorrowingTimestamp(
                      event.timestamp,
                    )
                  : isPending
                    ? "Belum dilakukan"
                    : "Waktu tidak tercatat"}
              </Text>

              {!isPending && (
                <Text
                  style={
                    styles.eventDescription
                  }
                >
                  {event.description}
                </Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 16,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },

  headerIcon: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },

  headerText: {
    flex: 1,
    gap: 3,
  },

  heading: {
    fontFamily:
      FONTS.bold,
    fontSize: FONT_SIZE.button,
    color: TEXT,
  },

  subtitle: {
    fontFamily:
      FONTS.regular,
    fontSize: 12,
    color: MUTED,
  },

  divider: {
    height: 1,
    backgroundColor: BORDER,
    marginVertical: 18,
  },

  eventRow: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 12,
  },

  markerColumn: {
    width: 30,
    alignItems: "center",
  },

  marker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },

  connector: {
    width: 2,
    flex: 1,
    minHeight: 12,
    marginVertical: 4,
  },

  eventContent: {
    flex: 1,
    gap: 5,
    paddingTop: 3,
  },

  eventSpacing: {
    paddingBottom: 20,
  },

  eventTitle: {
    fontFamily:
      FONTS.bold,
    fontSize: 13,
    lineHeight: 19,
    color: TEXT,
  },

  timestamp: {
    fontFamily:
      FONTS.medium,
    fontSize: 11,
    lineHeight: 17,
    color: MUTED,
  },

  eventDescription: {
    fontFamily:
      FONTS.regular,
    fontSize: 12,
    lineHeight: 19,
    color: MUTED,
  },
});
