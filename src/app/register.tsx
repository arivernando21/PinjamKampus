
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import Screen from '../components/ui/Screen';
import Button from '../components/ui/Button';
import Logo from '../components/branding/Logo';

import { COLORS } from '../constants/colors';
import { FONTS } from '../constants/typography';

export default function RegisterScreen() {
  const router = useRouter();

  return (
    <Screen>
      <View style={styles.content}>
        <Logo />

        <Text style={styles.title}>
          Gabung PinjamKampus
        </Text>

        <Text style={styles.description}>
          Halaman registrasi dan verifikasi
          mahasiswa akan dikembangkan
          pada tahap Authentication.
        </Text>

        <Button
          title="Sudah punya akun? Masuk"
          onPress={() => router.replace('/login')}
        />

        <Button
          title="Kembali ke Welcome"
          variant="outline"
          onPress={() => router.replace('/')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: 20,
  },

  title: {
    fontFamily: FONTS.extraBold,
    fontSize: 28,
    color: COLORS.textPrimary,
    textAlign: 'center',
  },

  description: {
    fontFamily: FONTS.regular,
    fontSize: 15,
    lineHeight: 24,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
});
