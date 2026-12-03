
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GraduationCap, CheckCircle2 } from 'lucide-react-native';

import { COLORS } from '../constants/colors';
import { FONTS, FONT_SIZE } from '../constants/typography';
import { SPACING, RADIUS } from '../constants/spacing';

export default function Index() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>

        <View style={styles.logoContainer}>
          <GraduationCap
            size={52}
            color={COLORS.primary}
            strokeWidth={1.8}
          />
        </View>

        <Text style={styles.brand}>
          pinjamkampus.
        </Text>

        <Text style={styles.tagline}>
          Pinjam lebih dekat.{'\n'}
          Hemat lebih banyak.
        </Text>

        <View style={styles.statusCard}>
          <CheckCircle2
            size={24}
            color={COLORS.primary}
          />

          <Text style={styles.statusText}>
            Fresh Campus Design System Ready!
          </Text>
        </View>

        <Text style={styles.version}>
          PinjamKampus v0.1.0
        </Text>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.screen,
  },

  logoContainer: {
    width: 112,
    height: 112,
    borderRadius: RADIUS.xl,
    backgroundColor: COLORS.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },

  brand: {
    fontFamily: FONTS.extraBold,
    fontSize: FONT_SIZE.display,
    color: COLORS.primary,
    letterSpacing: -1.5,
  },

  tagline: {
    fontFamily: FONTS.medium,
    fontSize: FONT_SIZE.md,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 26,
    marginTop: SPACING.md,
  },

  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
    backgroundColor: COLORS.primaryLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    marginTop: SPACING.xxl,
    width: '100%',
  },

  statusText: {
    flexShrink: 1,
    fontFamily: FONTS.semiBold,
    fontSize: FONT_SIZE.sm,
    color: COLORS.primary,
  },

  version: {
    fontFamily: FONTS.regular,
    fontSize: FONT_SIZE.xs,
    color: COLORS.textMuted,
    marginTop: SPACING.xl,
  },
});
