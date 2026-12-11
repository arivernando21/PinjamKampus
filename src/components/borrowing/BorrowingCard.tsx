import {
  useEffect,
  useState,
} from "react";

import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  CalendarDays,
  ChevronRight,
  Package,
} from "lucide-react-native";

import type {
  BorrowingWithItem,
} from "../../types/borrowing";

import {
  itemService,
} from "../../services/item.service";

import {
  formatBorrowingDate,
  formatBorrowingTimestamp,
} from "../../utils/borrowing-date";

import BorrowingStatusBadge from
  "./BorrowingStatusBadge";

type Props = {
  borrowing: BorrowingWithItem;
  onPress: () => void;
};

export default function BorrowingCard({
  borrowing,
  onPress,
}: Props) {
  const [imageUrl, setImageUrl] =
    useState<string | null>(null);

  const imagePath =
    borrowing.item?.image_path;

  useEffect(() => {
    let cancelled = false;

    setImageUrl(null);

    if (imagePath) {
      itemService
        .getImageUrl(imagePath)
        .then((url) => {
          if (!cancelled) {
            setImageUrl(url);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setImageUrl(null);
          }
        });
    }

    return () => {
      cancelled = true;
    };
  }, [imagePath]);

  return (
    <Pressable
      style={styles.card}
      onPress={onPress}
    >
      <View style={styles.topRow}>
        <View style={styles.imageBox}>
          {imageUrl ? (
            <Image
              source={{ uri: imageUrl }}
              style={styles.image}
              onError={() =>
                setImageUrl(null)
              }
            />
          ) : (
            <Package
              size={30}
              color="#167D57"
            />
          )}
        </View>

        <View style={styles.info}>
          <Text
            style={styles.name}
            numberOfLines={2}
          >
            {borrowing.item?.name ??
              "Barang peminjaman"}
          </Text>

          <BorrowingStatusBadge
            status={borrowing.status}
          />
        </View>
      </View>

      <View style={styles.dateRow}>
        <CalendarDays
          size={16}
          color="#64748B"
        />

        <Text style={styles.date}>
          {formatBorrowingDate(
            borrowing.start_date,
          )}
          {" - "}
          {formatBorrowingDate(
            borrowing.due_date,
          )}
        </Text>
      </View>

      {borrowing.status === "return_requested" && <Text style={styles.date}>Menunggu konfirmasi pemilik{borrowing.return_requested_at ? ` · ${formatBorrowingTimestamp(borrowing.return_requested_at)}` : ""}</Text>}
      {borrowing.status === "completed" && <Text style={styles.link}>Selesai: {formatBorrowingTimestamp(borrowing.completed_at)}</Text>}
      <View style={styles.divider} />

      <View style={styles.footer}>
        <Text style={styles.link}>
          Lihat detail transaksi
        </Text>

        <ChevronRight
          size={19}
          color="#167D57"
        />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE5DC",
    borderRadius: 18,
    padding: 16,
    gap: 14,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  imageBox: {
    width: 72,
    height: 72,
    borderRadius: 14,
    backgroundColor: "#E7F0E5",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  info: {
    flex: 1,
    gap: 8,
  },
  name: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 15,
    color: "#192D24",
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  date: {
    flex: 1,
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 12,
    color: "#64748B",
  },
  divider: {
    height: 1,
    backgroundColor: "#E5EAE5",
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  link: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 13,
    color: "#167D57",
  },
});
