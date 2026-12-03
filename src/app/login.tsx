
import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';

import Screen from '../components/ui/Screen';
import Button from '../components/ui/Button';
import Logo from '../components/branding/Logo';

import { COLORS } from '../constants/colors';
import { FONTS } from '../constants/typography';

export default function LoginScreen() {
  const router = useRouter();

  return (
    <Screen>
      <View style={styles.content}>
        <Logo />

        <Text style={styles.title}>
          Halo, teman kampus!
        </Text>

        <Text style={styles.description}>
          Halaman login akan dikembangkan
          pada tahap Authentication.
        </Text>

        <Button
          title="Buat akun"
          onPress={() => router.replace('/register')}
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
