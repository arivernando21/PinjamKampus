
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  CheckCircle2,
  GraduationCap,
} from 'lucide-react-native';

export default function EmailVerifiedScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
      >
        <View style={styles.main}>
          <View style={styles.iconContainer}>
            <CheckCircle2
              size={90}
              color="#167D57"
              strokeWidth={1.8}
            />
          </View>

          <Text style={styles.title}>
            Email berhasil diverifikasi!
          </Text>

          <Text style={styles.description}>
            Selamat! Alamat email kamu sudah
            terverifikasi. Satu langkah lebih dekat
            untuk bergabung dengan komunitas kampus.
          </Text>

          <View style={styles.statusCard}>
            <View style={styles.statusRow}>
              <CheckCircle2
                size={23}
                color="#167D57"
              />

              <Text style={styles.successText}>
                Verifikasi email selesai
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.statusRow}>
              <GraduationCap
                size={23}
                color="#64748B"
              />

              <Text style={styles.pendingText}>
                Verifikasi mahasiswa belum selesai
              </Text>
            </View>
          </View>
        </View>

        <Pressable
          style={styles.button}
          onPress={() => router.replace('/')}
        >
          <Text style={styles.buttonText}>
            Kembali ke Welcome
          </Text>
        </Pressable>

        <Text style={styles.footer}>
          Temukan. Pinjam. Berbagi.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F8F1',
  },
  content: {
    flexGrow: 1,
    padding: 24,
    paddingBottom: 32,
  },
  main: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 32,
  },
  iconContainer: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#DDF4A5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    lineHeight: 38,
    textAlign: 'center',
    color: '#172B22',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    marginBottom: 16,
  },
  description: {
    fontSize: 15,
    lineHeight: 25,
    textAlign: 'center',
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  statusCard: {
    width: '100%',
    backgroundColor: '#E3F1E8',
    borderRadius: 18,
    padding: 18,
    marginTop: 28,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  successText: {
    flex: 1,
    color: '#167D57',
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  pendingText: {
    flex: 1,
    color: '#64748B',
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
  divider: {
    height: 1,
    backgroundColor: '#C8DDD0',
    marginVertical: 16,
  },
  button: {
    minHeight: 56,
    backgroundColor: '#167D57',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  footer: {
    textAlign: 'center',
    marginTop: 20,
    color: '#64748B',
    fontSize: 12,
    fontFamily: 'PlusJakartaSans_400Regular',
  },
});
