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

const PRIMARY = "#167D57";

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
    backgroundColor: "#F7F9F3",
  },

  content: {
    padding: 20,
    paddingBottom: 32,
    gap: 24,
  },

  title: {
    fontFamily: "PlusJakartaSans_800ExtraBold",
    fontSize: 26,
    color: "#192D24",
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
    backgroundColor: "#DDF4A5",
    alignItems: "center",
    justifyContent: "center",
  },

  name: {
    fontFamily: "PlusJakartaSans_800ExtraBold",
    fontSize: 22,
    color: "#192D24",
    textAlign: "center",
  },

  email: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 13,
    color: "#64748B",
  },

  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#E7F0E5",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },

  badgeText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 11,
    color: PRIMARY,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#DCE5DC",
    borderRadius: 18,
    padding: 18,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 20,
  },

  cardTitle: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 15,
    color: "#192D24",
  },

  label: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 12,
    color: "#64748B",
    marginBottom: 5,
  },

  value: {
    fontFamily: "PlusJakartaSans_600SemiBold",
    fontSize: 14,
    color: "#192D24",
  },

  divider: {
    height: 1,
    backgroundColor: "#E7EEE7",
    marginVertical: 14,
  },

  logoutButton: {
    minHeight: 54,
    borderRadius: 14,
    backgroundColor: "#FEE2E2",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },

  logoutText: {
    fontFamily: "PlusJakartaSans_700Bold",
    fontSize: 14,
    color: "#B91C1C",
  },

  footer: {
    fontFamily: "PlusJakartaSans_400Regular",
    fontSize: 11,
    color: "#64748B",
    textAlign: "center",
  },
});
