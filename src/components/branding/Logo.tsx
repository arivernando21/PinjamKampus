
import { StyleSheet, Text, View } from 'react-native';
import { GraduationCap } from 'lucide-react-native';

import { COLORS } from '../../constants/colors';
import { FONTS } from '../../constants/typography';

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
            width: large ? 44 : 34,
            height: large ? 44 : 34,
          },
        ]}
      >
        <GraduationCap
          size={large ? 28 : 22}
          color={COLORS.primary}
          strokeWidth={2}
        />
      </View>

      <Text
        style={[
          styles.brand,
          { fontSize: large ? 26 : 20 },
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
    gap: 8,
  },

  iconBox: {
    backgroundColor: COLORS.secondary,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  brand: {
    fontFamily: FONTS.extraBold,
    color: COLORS.primary,
    letterSpacing: -1.2,
  },
});
