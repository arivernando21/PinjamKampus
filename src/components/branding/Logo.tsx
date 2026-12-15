import { StyleSheet, Text, View } from 'react-native';
import { GraduationCap } from 'lucide-react-native';

import { COLORS } from '../../constants/colors';
import { RADIUS, SPACING, SIZES } from '../../constants/spacing';
import { FONTS, FONT_SIZE } from '../../constants/typography';

type LogoProps = {
  size?: 'small' | 'large';
};

export default function Logo({
  size = 'large',
}: LogoProps) {
  const large = size === 'large';

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconBox,
          {
            width: large ? SIZES.logoLarge : SIZES.logoSmall,
            height: large ? SIZES.logoLarge : SIZES.logoSmall,
          },
        ]}
      >
        <GraduationCap
          size={large ? SIZES.logoIconLarge : SIZES.logoIconSmall}
          color={COLORS.primary}
          strokeWidth={2}
        />
      </View>

      <Text
        style={[
          styles.brand,
          { fontSize: large ? FONT_SIZE.brand : FONT_SIZE.xl },
        ]}
      >
        pinjamkampus.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },

  iconBox: {
    backgroundColor: COLORS.secondary,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },

  brand: {
    fontFamily: FONTS.extraBold,
    color: COLORS.primary,
    letterSpacing: -1.2,
  },
});
