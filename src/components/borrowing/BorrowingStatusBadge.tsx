
import {
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  BORROWING_STATUS_LABELS,
  type BorrowingStatus,
} from "../../types/borrowing";

const STATUS_COLORS: Record<
  BorrowingStatus,
  { background: string; text: string }
> = {
  pending: {
    background: "#FFF4D9",
    text: "#A66D13",
  },
  approved: {
    background: "#E0F2FE",
    text: "#0369A1",
  },
  active: {
    background: "#DCFCE7",
    text: "#167D57",
  },
  rejected: {
    background: "#FEE2E2",
    text: "#B91C1C",
  },
  cancelled: {
    background: "#E2E8F0",
    text: "#475569",
  },
  return_requested: {
    background: "#EDE9FE",
    text: "#6D28D9",
  },
  completed: {
    background: "#E7F0E5",
    text: "#167D57",
  },
};

export default function BorrowingStatusBadge({
  status,
}: {
  status: BorrowingStatus;
}) {
  const colors = STATUS_COLORS[status];

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor:
            colors.background,
        },
      ]}
    >
      <Text
        style={[
          styles.text,
          { color: colors.text },
        ]}
      >
        {BORROWING_STATUS_LABELS[status]}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  text: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 11,
  },
});
