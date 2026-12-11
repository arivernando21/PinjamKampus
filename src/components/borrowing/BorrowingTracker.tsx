
import { useEffect, useState } from "react";

import {
  AppState,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  Clock,
  PackageCheck,
} from "lucide-react-native";

import {
  formatBorrowingDate,
  formatBorrowingTimestamp,
  getBorrowingProgress,
  getRemainingBorrowingDays,
  getTodayWib,
  isValidDateString,
} from "../../utils/borrowing-date";

const PRIMARY = "#167D57";
const TEXT = "#192D24";
const MUTED = "#64748B";
const BORDER = "#DCE5DC";

type BorrowingTrackerProps = {
  borrowing: {
    status: string;
    start_date: string;
    due_date: string;
    return_requested_at?: string | null;
    completed_at?: string | null;
  };
};

export default function BorrowingTracker({
  borrowing,
}: BorrowingTrackerProps) {
  const [today, setToday] = useState(
    getTodayWib,
  );

  useEffect(() => {
    const refreshToday = () => {
      setToday(getTodayWib());
    };

    const timer = setInterval(
      refreshToday,
      60000,
    );

    const subscription =
      AppState.addEventListener(
        "change",
        (state) => {
          if (state === "active") {
            refreshToday();
          }
        },
      );

    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);

  const {
    status,
    start_date,
    due_date,
    return_requested_at,
    completed_at,
  } = borrowing;

  if (
    ![
      "approved",
      "active",
      "return_requested",
      "completed",
    ].includes(status)
  ) {
    return null;
  }

  if (
    !isValidDateString(start_date) ||
    !isValidDateString(due_date) ||
    due_date <= start_date
  ) {
    return null;
  }

  const remaining =
    getRemainingBorrowingDays(
      due_date,
      today,
    );

  const progress = getBorrowingProgress(
    start_date,
    due_date,
    today,
  );

  let title = `${remaining} hari lagi`;
  let subtitle = "Peminjaman aktif";
  let description =
    "Jaga barang dengan baik dan kembalikan sesuai kesepakatan.";

  let color = PRIMARY;
  let iconBackground = "#E7F0E5";
  let Icon = CalendarClock;
  let displayedProgress = progress;

  if (status === "completed") {
    title = "Peminjaman selesai";
    subtitle = "Barang telah dikembalikan";
    description =
      "Pengembalian telah dikonfirmasi oleh pemilik barang.";

    Icon = CheckCircle2;
    displayedProgress = 100;
  } else if (
    status === "return_requested"
  ) {
    title = "Menunggu konfirmasi";
    subtitle = "Pengembalian diajukan";
    description =
      "Pemilik perlu memastikan barang telah diterima sebelum transaksi diselesaikan.";

    color = "#7355A8";
    iconBackground = "#EDE7F7";
    Icon = PackageCheck;
  } else if (status === "approved") {
    title = "Menunggu pengambilan";
    subtitle = "Peminjaman disetujui";
    description =
      "Ambil barang sesuai jadwal dan lokasi yang telah disepakati.";

    Icon = Clock;
    displayedProgress = 0;

    if (today >= due_date) {
      title = "Jadwal telah berakhir";
      description =
        "Hubungi pemilik untuk menyelesaikan transaksi yang belum diambil.";

      color = "#B91C1C";
      iconBackground = "#FEE2E2";
      Icon = AlertCircle;
    }
  } else if (remaining < 0) {
    title = `Terlambat ${Math.abs(
      remaining,
    )} hari`;

    subtitle = "Peminjaman terlambat";
    description =
      "Segera hubungi pemilik dan kembalikan barang yang dipinjam.";

    color = "#B91C1C";
    iconBackground = "#FEE2E2";
    Icon = AlertCircle;
    displayedProgress = 100;
  } else if (remaining === 0) {
    title = "Jatuh tempo hari ini";
    subtitle = "Batas pengembalian";
    description =
      "Hari ini merupakan batas waktu pengembalian barang.";

    color = "#A66D13";
    iconBackground = "#FFF0D5";
    Icon = Clock;
    displayedProgress = 100;
  }

  const progressWidth =
    `${displayedProgress}%` as `${number}%`;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View
          style={[
            styles.iconContainer,
            {
              backgroundColor:
                iconBackground,
            },
          ]}
        >
          <Icon size={23} color={color} />
        </View>

        <View style={styles.headerText}>
          <Text style={styles.heading}>
            Borrowing Tracker
          </Text>

          <Text style={styles.subtitle}>
            {subtitle}
          </Text>
        </View>
      </View>

      <Text
        style={[
          styles.trackerTitle,
          { color },
        ]}
      >
        {title}
      </Text>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              width: progressWidth,
              backgroundColor: color,
            },
          ]}
        />
      </View>

      <Text style={styles.progressCaption}>
        {status === "completed"
          ? "Transaksi telah selesai"
          : `${displayedProgress}% waktu peminjaman`}
      </Text>

      <View style={styles.dateRow}>
        <View style={styles.dateColumn}>
          <Text style={styles.label}>
            Mulai pinjam
          </Text>

          <Text style={styles.dateValue}>
            {formatBorrowingDate(
              start_date,
            )}
          </Text>
        </View>

        <View style={styles.dateColumn}>
          <Text style={styles.label}>
            Jatuh tempo
          </Text>

          <Text style={styles.dateValue}>
            {formatBorrowingDate(
              due_date,
            )}
          </Text>
        </View>
      </View>

      <View style={styles.divider} />

      <Text style={styles.description}>
        {description}
      </Text>

      {status === "return_requested" &&
        return_requested_at && (
          <Text style={styles.timestamp}>
            Diajukan:{" "}
            {formatBorrowingTimestamp(
              return_requested_at,
            )}
          </Text>
        )}

      {status === "completed" &&
        completed_at && (
          <Text style={styles.timestamp}>
            Selesai:{" "}
            {formatBorrowingTimestamp(
              completed_at,
            )}
          </Text>
        )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: BORDER,
    padding: 16,
    gap: 14,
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
    alignItems: "center",
    justifyContent: "center",
  },

  headerText: {
    flex: 1,
    gap: 3,
  },

  heading: {
    fontFamily:
      "PlusJakartaSans_700Bold",
    fontSize: 15,
    color: TEXT,
  },

  subtitle: {
    fontFamily:
      "PlusJakartaSans_400Regular",
    fontSize: 12,
    color: MUTED,
  },

  trackerTitle: {
    fontFamily:
      "PlusJakartaSans_800ExtraBold",
    fontSize: 23,
    lineHeight: 32,
  },

  progressTrack: {
    height: 9,
    borderRadius: 10,
    backgroundColor: "#E7ECE7",
    overflow: "hidden",
  },

  progressFill: {
    height: "100%",
    borderRadius: 10,
  },

  progressCaption: {
    fontFamily:
      "PlusJakartaSans_500Medium",
    fontSize: 11,
    color: MUTED,
    marginTop: -7,
  },

  dateRow: {
    flexDirection: "row",
    gap: 12,
  },

  dateColumn: {
    flex: 1,
    gap: 5,
  },

  label: {
    fontFamily:
      "PlusJakartaSans_400Regular",
    fontSize: 11,
    color: MUTED,
  },

  dateValue: {
    fontFamily:
      "PlusJakartaSans_700Bold",
    fontSize: 12,
    color: TEXT,
  },

  divider: {
    height: 1,
    backgroundColor: BORDER,
  },

  description: {
    fontFamily:
      "PlusJakartaSans_400Regular",
    fontSize: 12,
    lineHeight: 20,
    color: MUTED,
  },

  timestamp: {
    fontFamily:
      "PlusJakartaSans_600SemiBold",
    fontSize: 11,
    lineHeight: 18,
    color: TEXT,
  },
});
