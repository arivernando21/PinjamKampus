
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { CheckCircle2, ShieldCheck } from 'lucide-react-native';

import Logo from '../components/branding/Logo';

export default function PasswordResetSuccessScreen() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Logo size="small" />

        <View style={styles.iconContainer}>
          <CheckCircle2 size={64} color="#167D57" />
        </View>

        <Text style={styles.title}>
          Kata sandi berhasil diubah!
        </Text>

        <Text style={styles.subtitle}>
          Sekarang kamu bisa masuk kembali menggunakan
          kata sandi barumu.
        </Text>

        <View style={styles.infoBox}>
          <ShieldCheck size={26} color="#167D57" />

          <Text style={styles.infoText}>
            Kata sandi akun PinjamKampus kamu
            telah berhasil diperbarui.
          </Text>
        </View>

        <Pressable
          style={styles.button}
          onPress={() => router.replace('/login')}
        >
          <Text style={styles.buttonText}>
            Masuk sekarang
          </Text>
        </Pressable>

        <Text style={styles.footer}>
          Temukan. Pinjam. Berbagi.
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F9F3',
  },

  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },

  iconContainer: {
    width: 124,
    height: 124,
    borderRadius: 62,
    backgroundColor: '#DDF4A5',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
    marginBottom: 28,
  },

  title: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 30,
    lineHeight: 40,
    color: '#192D24',
    textAlign: 'center',
  },

  subtitle: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 24,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 28,
  },

  infoBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 14,
    backgroundColor: '#E7F0E5',
    marginBottom: 32,
  },

  infoText: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 13,
    lineHeight: 21,
    color: '#167D57',
  },

  button: {
    width: '100%',
    minHeight: 54,
    backgroundColor: '#167D57',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },

  buttonText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 15,
    color: '#FFFFFF',
  },

  footer: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    color: '#64748B',
    marginTop: 32,
  },
});
