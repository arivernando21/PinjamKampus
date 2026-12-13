
import {
  Pressable,
  StyleSheet,
  View,
} from "react-native";

import { Star } from "lucide-react-native";

interface RatingStarsProps {
  value: number;
  onChange?: (value: number) => void;
  size?: number;
  disabled?: boolean;
}

const GOLD = "#EAB308";
const EMPTY = "#CBD5E1";

export default function RatingStars({
  value,
  onChange,
  size = 32,
  disabled = false,
}: RatingStarsProps) {
  const interactive =
    typeof onChange === "function" && !disabled;

  return (
    <View style={styles.container}>
      {[1, 2, 3, 4, 5].map((star) => {
        const selected = star <= value;

        const icon = (
          <Star
            size={size}
            color={selected ? GOLD : EMPTY}
            fill={selected ? GOLD : "transparent"}
            strokeWidth={1.8}
          />
        );

        if (!interactive) {
          return (
            <View key={star} style={styles.star}>
              {icon}
            </View>
          );
        }

        return (
          <Pressable
            key={star}
            accessibilityRole="button"
            accessibilityLabel={`${star} bintang`}
            accessibilityState={{
              selected: value === star,
            }}
            hitSlop={5}
            onPress={() => onChange?.(star)}
            style={({ pressed }) => [
              styles.star,
              pressed && styles.pressed,
            ]}
          >
            {icon}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 5,
  },
  star: {
    padding: 4,
  },
  pressed: {
    opacity: 0.65,
    transform: [{ scale: 0.92 }],
  },
});