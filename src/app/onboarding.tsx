import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { useRouter } from "expo-router";

import {
    ArrowLeft,
    GraduationCap,
    MapPin,
    Package,
    ShieldCheck,
    Users,
    Wallet,
} from "lucide-react-native";

import Button from "../components/ui/Button";
import Screen from "../components/ui/Screen";

import { COLORS } from "../constants/colors";
import { FONTS } from "../constants/typography";

const SLIDES = [
  {
    label: "TEMUKAN BARANG",
    title: "Barang dekat,\nkuliah lancar.",
    description:
      "Temukan kalkulator, buku, jas lab, dan kebutuhan kuliah lainnya dari mahasiswa di sekitar kampusmu.",
    icon: MapPin,
    smallIcon: Package,
  },
  {
    label: "HEMAT DAN BERBAGI",
    title: "Lebih hemat,\nlebih bermanfaat.",
    description:
      "Nggak perlu membeli semuanya. Pinjam barang yang kamu butuhkan dan bagikan barang yang jarang kamu gunakan.",
    icon: Wallet,
    smallIcon: Users,
  },
  {
    label: "PINJAM DENGAN AMAN",
    title: "Pinjam aman,\ntanpa khawatir.",
    description:
      "Nikmati pengalaman meminjam dengan verifikasi mahasiswa, pencatatan peminjaman, dan sistem keamanan yang terintegrasi.",
    icon: ShieldCheck,
    smallIcon: GraduationCap,
  },
];

export default function OnboardingScreen() {
  const router = useRouter();

  const [currentIndex, setCurrentIndex] = useState(0);

  const slide = SLIDES[currentIndex];
  const MainIcon = slide.icon;
  const SmallIcon = slide.smallIcon;

  const isLastSlide = currentIndex === SLIDES.length - 1;

  const handleNext = () => {
    if (isLastSlide) {
      router.replace("/register");
    } else {
      setCurrentIndex((previous) => previous + 1);
    }
  };

  const handleBack = () => {
    if (currentIndex === 0) {
      router.replace("/");
    } else {
      setCurrentIndex((previous) => previous - 1);
    }
  };

  return (
    <Screen>
      <View style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <Pressable
            style={styles.backButton}
            onPress={handleBack}
            accessibilityRole="button"
            accessibilityLabel="Kembali"
          >
            <ArrowLeft size={24} color={COLORS.primary} />
          </Pressable>

          <Text style={styles.counter}>0{currentIndex + 1} / 03</Text>

          <Pressable
            onPress={() => router.replace("/register")}
            accessibilityRole="button"
          >
            <Text style={styles.skipText}>Lewati</Text>
          </Pressable>
        </View>

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* ILLUSTRATION */}
          <View style={styles.illustration}>
            <View style={styles.outerCircle}>
              <View style={styles.innerCircle}>
                <MainIcon size={100} color={COLORS.primary} strokeWidth={1.6} />
              </View>
            </View>

            <View style={styles.floatingIcon}>
              <SmallIcon size={30} color={COLORS.primary} strokeWidth={1.8} />
            </View>

            <View style={styles.decorativeDot} />
            <View style={styles.decorativeDotTwo} />
          </View>

          {/* TEXT CONTENT */}
          <View style={styles.textContent}>
            <Text style={styles.label}>{slide.label}</Text>

            <Text style={styles.title}>{slide.title}</Text>

            <Text style={styles.description}>{slide.description}</Text>
          </View>
        </ScrollView>

        {/* PAGINATION */}
        <View style={styles.pagination}>
          {SLIDES.map((_, index) => (
            <Pressable
              key={index}
              onPress={() => setCurrentIndex(index)}
              accessibilityRole="button"
              accessibilityLabel={`Halaman ${index + 1}`}
              accessibilityState={{
                selected: index === currentIndex,
              }}
              style={styles.dotButton}
            >
              <View
                style={[styles.dot, index === currentIndex && styles.activeDot]}
              />
            </Pressable>
          ))}
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Button
            title={isLastSlide ? "Buat akun" : "Selanjutnya"}
            onPress={handleNext}
          />

          <View style={styles.loginContainer}>
            <Text style={styles.loginText}>Sudah punya akun?</Text>

            <Pressable
              onPress={() => router.replace("/login")}
              accessibilityRole="button"
            >
              <Text style={styles.loginLink}>Masuk</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 12,
    paddingBottom: 20,
  },

  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#E5F1E9",
    alignItems: "center",
    justifyContent: "center",
  },

  counter: {
    fontFamily: FONTS.medium,
    fontSize: 13,
    color: "#64748B",
  },

  skipText: {
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    color: COLORS.primary,
  },

  scroll: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    paddingBottom: 12,
  },

  illustration: {
    height: 280,
    backgroundColor: "#DDF4A5",
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    marginBottom: 32,
  },

  outerCircle: {
    width: 210,
    height: 210,
    borderRadius: 105,
    backgroundColor: "#CBE98F",
    alignItems: "center",
    justifyContent: "center",
  },

  innerCircle: {
    width: 164,
    height: 164,
    borderRadius: 82,
    backgroundColor: "#EDF9CF",
    alignItems: "center",
    justifyContent: "center",
  },

  floatingIcon: {
    position: "absolute",
    bottom: 25,
    right: 24,
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#167D57",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: {
      width: 0,
      height: 4,
    },
  },

  decorativeDot: {
    position: "absolute",
    top: 35,
    right: 35,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: "#167D57",
    opacity: 0.5,
  },

  decorativeDotTwo: {
    position: "absolute",
    bottom: 40,
    left: 35,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#167D57",
    opacity: 0.3,
  },

  textContent: {
    gap: 14,
  },

  label: {
    fontFamily: FONTS.bold,
    fontSize: 12,
    letterSpacing: 1.5,
    color: COLORS.primary,
  },

  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 32,
    lineHeight: 42,
    letterSpacing: -1,
    color: "#192D24",
  },

  description: {
    fontFamily: FONTS.regular,
    fontSize: 15,
    lineHeight: 25,
    color: "#64748B",
  },

  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginVertical: 12,
  },

  dotButton: {
    minWidth: 32,
    minHeight: 32,
    alignItems: "center",
    justifyContent: "center",
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#CDD8CB",
  },

  activeDot: {
    width: 26,
    backgroundColor: COLORS.primary,
  },

  footer: {
    gap: 20,
  },

  loginContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 5,
  },

  loginText: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: "#64748B",
  },

  loginLink: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.primary,
  },
});
