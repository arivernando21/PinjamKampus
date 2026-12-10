import { Redirect, useRouter } from "expo-router";
import { ArrowRight } from "lucide-react-native";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useAuth } from "../providers/AuthProvider";

import Logo from "../components/branding/Logo";
import WelcomeIllustration from "../components/branding/WelcomeIllustration";
import Button from "../components/ui/Button";
import Screen from "../components/ui/Screen";

import { COLORS } from "../constants/colors";
import { SPACING } from "../constants/spacing";
import { FONTS } from "../constants/typography";

export default function WelcomeScreen() {
  const router = useRouter();

  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
        />
      </View>
    );
  }

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <Logo />
        </View>

        <View style={styles.hero}>
          <WelcomeIllustration />
        </View>

        <View style={styles.description}>
          <View style={styles.badge}>
            <View style={styles.badgeDot} />

            <Text style={styles.badgeText}>HEMAT BARENG TEMAN KAMPUS</Text>
          </View>

          <Text style={styles.title}>
            Nggak harus beli, <Text style={styles.highlight}>pinjam aja.</Text>
          </Text>

          <Text style={styles.subtitle}>
            Temukan barang kebutuhan kuliah, pinjam dari teman satu kampus, dan
            berbagi dengan mudah dan aman.
          </Text>
        </View>

        <View style={styles.footer}>
          <Button
            title="Mulai sekarang"
            onPress={() => router.push("/onboarding")}
            icon={<ArrowRight size={20} color={COLORS.white} />}
          />

          <View style={styles.loginRow}>
            <Text style={styles.loginText}>Sudah punya akun?</Text>

            <Pressable
              accessibilityRole="link"
              onPress={() => router.push("/login")}
              hitSlop={10}
            >
              <Text style={styles.loginLink}>Masuk</Text>
            </Pressable>
          </View>

          <Text style={styles.footerText}>
            Dari mahasiswa, untuk mahasiswa.
          </Text>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingTop: SPACING.xl,
    paddingBottom: SPACING.xl,
  },

  header: {
    alignItems: "center",
    marginBottom: SPACING.xxl,
  },

  hero: {
    alignItems: "center",
    marginBottom: SPACING.xl,
  },

  description: {
    gap: SPACING.md,
  },

  badge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 20,
  },

  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },

  badgeText: {
    fontFamily: FONTS.bold,
    fontSize: 10,
    letterSpacing: 0.4,
    color: COLORS.primary,
  },

  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 34,
    lineHeight: 43,
    letterSpacing: -1.5,
    color: COLORS.textPrimary,
  },

  highlight: {
    color: COLORS.primary,
  },

  subtitle: {
    fontFamily: FONTS.regular,
    fontSize: 15,
    lineHeight: 24,
    color: COLORS.textSecondary,
  },

  footer: {
    marginTop: "auto",
    paddingTop: SPACING.xxl,
    gap: SPACING.lg,
  },

  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 5,
  },

  loginText: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textSecondary,
  },

  loginLink: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.primary,
  },

  footerText: {
    fontFamily: FONTS.medium,
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: "center",
  },

  loadingContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: "center",
    alignItems: "center",
  },
});
