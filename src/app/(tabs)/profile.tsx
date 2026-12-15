import { RADIUS } from "../../constants/spacing";
import { FONTS, FONT_SIZE } from "../../constants/typography";
import { COLORS } from "../../constants/colors";
import { useState } from "react";

import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  GraduationCap,
  LogOut,
  ShieldCheck,
  UserRound,
} from "lucide-react-native";

import { useAuth } from "../../providers/AuthProvider";
import { useStudentVerification } from "../../providers/StudentVerificationProvider";

import { ReputationPanel, RestrictionPanel, useRestriction } from "../../components/trust/TrustPanels";

const PRIMARY = COLORS.primary;

export default function ProfileScreen() {
  const router = useRouter();
  const restriction = useRestriction();

  const { user, signOut } = useAuth();

  const { verification, isVerified } =
    useStudentVerification();

  const [loggingOut, setLoggingOut] = useState(false);

  const fullName =
    verification?.full_name ??
    (typeof user?.user_metadata?.full_name === "string"
      ? user.user_metadata.full_name
      : "Mahasiswa");

  const fields = [
    {
      label: "Alamat email",
      value: user?.email ?? "-",
    },
    {
      label: "Nomor Induk Mahasiswa",
      value: verification?.nim ?? "-",
    },
    {
      label: "Universitas",
      value: verification?.university ?? "-",
    },
    {
      label: "Fakultas",
      value: verification?.faculty ?? "-",
    },
    {
      label: "Program studi",
      value: verification?.study_program ?? "-",
    },
  ];

  async function handleLogout() {
    if (loggingOut) return;

    try {
      setLoggingOut(true);

      await signOut();

      router.replace("/login");
    } catch {
      Alert.alert(
        "Gagal keluar",
        "Silakan coba kembali.",
      );
    } finally {
      setLoggingOut(false);
    }
  }

  function confirmLogout() {
    Alert.alert(
      "Keluar dari akun?",
      "Kamu dapat masuk kembali kapan saja.",
      [
        {
          text: "Batal",
          style: "cancel",
        },
        {
          text: "Keluar",
          style: "destructive",
          onPress: () => {
            void handleLogout();
          },
        },
      ],
    );
  }

  return (
    <SafeAreaView
      style={styles.container}
      edges={["top", "left", "right"]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <Text style={styles.title}>Profil saya</Text>

        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <UserRound
              size={45}
              color={PRIMARY}
              strokeWidth={1.6}
            />
          </View>

          <Text style={styles.name}>
            {fullName}
          </Text>

          <Text style={styles.email}>
            {user?.email ?? "-"}
          </Text>

          {isVerified && (
            <View style={styles.badge}>
              <ShieldCheck
                size={17}
                color={PRIMARY}
              />

              <Text style={styles.badgeText}>
                Mahasiswa terverifikasi
              </Text>
            </View>
          )}
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <GraduationCap
              size={23}
              color={PRIMARY}
            />

            <Text style={styles.cardTitle}>
              Identitas mahasiswa
            </Text>
          </View>

          {fields.map((field, index) => (
            <View key={field.label}>
              {index > 0 && (
                <View style={styles.divider} />
              )}

              <Text style={styles.label}>
                {field.label}
              </Text>

              <Text style={styles.value}>
                {field.value}
              </Text>
            </View>
          ))}
        </View>

        {isVerified && user?.id && <ReputationPanel userId={user.id} />}
        {isVerified && <RestrictionPanel state={restriction} />}
        <Pressable style={styles.card} onPress={() => router.push("/reports")}><Text style={styles.cardTitle}>Laporan saya ›</Text></Pressable>
        <Pressable
          style={[
            styles.logoutButton,
            loggingOut && { opacity: 0.6 },
          ]}
          disabled={loggingOut}
          onPress={confirmLogout}
        >
          {loggingOut ? (
            <ActivityIndicator color="#B91C1C" />
          ) : (
            <>
              <LogOut
                size={20}
                color="#B91C1C"
              />

              <Text style={styles.logoutText}>
                Keluar dari akun
              </Text>
            </>
          )}
        </Pressable>

        <Text style={styles.footer}>
          PinjamKampus v1.0.0
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    padding: 20,
    paddingBottom: 32,
    gap: 24,
  },

  title: {
    fontFamily: FONTS.extraBold,
    fontSize: FONT_SIZE.heading,
    color: COLORS.textPrimary,
  },

  profileHeader: {
    alignItems: "center",
    gap: 10,
    paddingVertical: 10,
  },

  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.secondary,
    alignItems: "center",
    justifyContent: "center",
  },

  name: {
    fontFamily: FONTS.extraBold,
    fontSize: 22,
    color: COLORS.textPrimary,
    textAlign: "center",
  },

  email: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textSecondary,
  },

  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },

  badgeText: {
    fontFamily: FONTS.bold,
    fontSize: 11,
    color: PRIMARY,
  },

  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    borderRadius: RADIUS.lg,
    padding: 18,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
  },

  cardTitle: {
    fontFamily: FONTS.bold,
    fontSize: FONT_SIZE.button,
    color: COLORS.textPrimary,
  },

  label: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 5,
  },

  value: {
    fontFamily: FONTS.semiBold,
    fontSize: 14,
    color: COLORS.textPrimary,
  },

  divider: {
    height: 1,
    backgroundColor: "#E7EEE7",
    marginVertical: 14,
  },

  logoutButton: {
    minHeight: 54,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.errorLight,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  logoutText: {
    fontFamily: FONTS.bold,
    fontSize: 14,
    color: COLORS.dangerText,
  },

  footer: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
});
