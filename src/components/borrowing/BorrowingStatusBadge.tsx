import {
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  BORROWING_STATUS_LABELS,
  type BorrowingStatus,
} from "../../types/borrowing";

import { COLORS } from "../../constants/colors";
import { RADIUS, SPACING } from "../../constants/spacing";
import { FONTS, FONT_SIZE } from "../../constants/typography";

const STATUS_COLORS: Record<
  BorrowingStatus,
  { background: string; text: string }
> = {
  pending: {
    background: COLORS.warningLight,
    text: COLORS.warningText,
  },
  approved: {
    background: COLORS.infoLight,
    text: COLORS.infoText,
  },
  active: {
    background: COLORS.primarySoft,
    text: COLORS.primary,
  },
  rejected: {
    background: COLORS.errorLight,
    text: COLORS.dangerText,
  },
  cancelled: {
    background: COLORS.neutralLight,
    text: COLORS.neutralText,
  },
  return_requested: {
    background: COLORS.processingLight,
    text: COLORS.processingText,
  },
  completed: {
    background: COLORS.successLight,
    text: COLORS.successText,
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
    borderRadius: RADIUS.pill,
    paddingHorizontal: SPACING.md,
    paddingVertical: 7,
  },
  text: {
    fontFamily: FONTS.semiBold,
    fontSize: FONT_SIZE.badge,
  },
});
