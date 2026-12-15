import { Image } from "expo-image";
import { useState } from "react";

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  MapPin,
  Package,
} from "lucide-react-native";

import { COLORS } from "../../constants/colors";
import { RADIUS, SPACING, SIZES } from "../../constants/spacing";
import { FONTS, FONT_SIZE, LINE_HEIGHT } from "../../constants/typography";

type ItemCardProps = {
  item: {
    id: string;
    name: string;
    category: string;
    condition: string;
    pickup_location: string;
    status: string;
  };
  imageUrl?: string | null;
  distanceLabel?: string;
  onPress: () => void;
};

export default function ItemCard({
  item,
  imageUrl,
  distanceLabel,
  onPress,
}: ItemCardProps) {
  const [failedUrl, setFailedUrl] =
    useState<string | null>(null);

  const available = item.status === "available";

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${item.name}, ${available ? "tersedia" : "tidak tersedia"}, ${item.condition}, ${item.pickup_location}${distanceLabel ? `, ${distanceLabel}` : ""}`}
      accessibilityHint="Buka detail barang"
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.imageContainer}>
        {imageUrl && failedUrl !== imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            contentFit="cover"
            cachePolicy="memory"
            recyclingKey={imageUrl}
            onError={() => setFailedUrl(imageUrl)}
          />
        ) : (
          <Package size={SIZES.cardPlaceholderIcon} color={COLORS.primary} />
        )}

        <View
          style={[
            styles.statusBadge,
            !available && styles.unavailableBadge,
          ]}
        >
          <Text
            style={[
              styles.statusText,
              !available && styles.unavailableText,
            ]}
          >
            {available ? "Tersedia" : "Tidak tersedia"}
          </Text>
        </View>
      </View>

      <View style={styles.content}>
        <Text style={styles.category}>
          {item.category}
        </Text>

        <Text
          style={styles.name}
          numberOfLines={2}
        >
          {item.name}
        </Text>

        <Text style={styles.price}>
          Gratis dipinjam
        </Text>

        <Text style={styles.condition}>
          Kondisi: {item.condition}
        </Text>

        <View style={styles.locationRow}>
          <MapPin size={SIZES.cardLocationIcon} color={COLORS.textSecondary} />

          <Text
            style={styles.location}
            numberOfLines={1}
          >
            {item.pickup_location}
          </Text>
        </View>

        {distanceLabel && (
          <View style={styles.distanceBadge}>
            <MapPin size={SIZES.cardLocationIcon} color={COLORS.primaryDark} />
            <Text style={styles.distance}>{distanceLabel}</Text>
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: RADIUS.lg,
    overflow: "hidden",
  },

  imageContainer: {
    aspectRatio: 1.35,
    backgroundColor: COLORS.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },

  image: {
    width: "100%",
    height: "100%",
  },

  statusBadge: {
    position: "absolute",
    top: SPACING.badgeInset,
    left: SPACING.badgeInset,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.badgeVertical,
    borderRadius: RADIUS.sm,
  },

  unavailableBadge: {
    backgroundColor: COLORS.errorLight,
  },

  statusText: {
    fontFamily: FONTS.bold,
    fontSize: FONT_SIZE.micro,
    color: COLORS.primary,
  },

  unavailableText: {
    color: COLORS.dangerText,
  },

  content: {
    padding: SPACING.md,
    gap: SPACING.compact,
  },

  category: {
    fontFamily: FONTS.medium,
    fontSize: FONT_SIZE.caption,
    color: COLORS.textSecondary,
  },

  name: {
    fontFamily: FONTS.bold,
    fontSize: FONT_SIZE.cardTitle,
    lineHeight: LINE_HEIGHT.cardTitle,
    color: COLORS.textPrimary,
    minHeight: LINE_HEIGHT.cardTitle * 2,
  },

  price: {
    fontFamily: FONTS.bold,
    fontSize: FONT_SIZE.xs,
    color: COLORS.primary,
  },

  condition: {
    fontFamily: FONTS.regular,
    fontSize: FONT_SIZE.caption,
    color: COLORS.textSecondary,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    marginTop: SPACING.micro,
  },

  location: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: FONT_SIZE.caption,
    color: COLORS.textSecondary,
  },

  distanceBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.xs,
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADIUS.sm,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.badgeVertical,
  },

  distance: {
    fontFamily: FONTS.semiBold,
    fontSize: FONT_SIZE.xs,
    color: COLORS.primaryDark,
  },
});
