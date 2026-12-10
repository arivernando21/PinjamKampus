
import { useState } from "react";

import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

import {
  MapPin,
  Package,
} from "lucide-react-native";

const PRIMARY = "#167D57";
const TEXT = "#192D24";
const MUTED = "#64748B";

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
      onPress={onPress}
      style={styles.card}
    >
      <View style={styles.imageContainer}>
        {imageUrl && failedUrl !== imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            resizeMode="cover"
            onError={() => setFailedUrl(imageUrl)}
          />
        ) : (
          <Package size={42} color={PRIMARY} />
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
          <MapPin size={13} color={MUTED} />

          <Text
            style={styles.location}
            numberOfLines={1}
          >
            {item.pickup_location}
          </Text>
        </View>

        {distanceLabel && (
          <Text style={styles.distance}>
            {distanceLabel}
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE5DC",
    borderRadius: 16,
    overflow: "hidden",
  },

  imageContainer: {
    aspectRatio: 1.2,
    backgroundColor: "#E7F0E5",
    alignItems: "center",
    justifyContent: "center",
  },

  image: {
    width: "100%",
    height: "100%",
  },

  statusBadge: {
    position: "absolute",
    top: 9,
    left: 9,
    backgroundColor: "#E7F0E5",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
  },

  unavailableBadge: {
    backgroundColor: "#FEE2E2",
  },

  statusText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 9,
    color: PRIMARY,
  },

  unavailableText: {
    color: "#B91C1C",
  },

  content: {
    padding: 12,
    gap: 6,
  },

  category: {
    fontFamily: "PlusJakartaSans_500Medium",
    fontSize: 10,
    color: MUTED,
  },

  name: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 13,
    lineHeight: 19,
    color: TEXT,
    minHeight: 38,
  },

  price: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 12,
    color: PRIMARY,
  },

  condition: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 10,
    color: MUTED,
  },

  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 3,
  },

  location: {
    flex: 1,
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 10,
    color: MUTED,
  },

  distance: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 11,
    color: PRIMARY,
  },
});
