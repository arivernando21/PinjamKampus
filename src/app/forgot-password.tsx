
import { useState } from 'react';

import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

import {
  ArrowLeft,
  KeyRound,
  Mail,
  ShieldCheck,
} from 'lucide-react-native';

import Logo from '../components/branding/Logo';
import { authService } from '../services/auth.service';
import { isValidEmail } from '../utils/validation';

const PRIMARY = '#167D57';
const BACKGROUND = '#F7F9F3';
const TEXT = '#192D24';
const MUTED = '#64748B';
const BORDER = '#D6E1D7';

export default function ForgotPasswordScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  async function handleSendOtp() {
    if (loading) return;

    setErrorMessage('');

    const normalizedEmail = email.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
      setErrorMessage(
        'Masukkan alamat email yang valid.'
      );
      return;
    }

    try {
      setLoading(true);

      await authService.requestPasswordReset(
        normalizedEmail
      );

      router.push({
        pathname: '/verify-reset-otp',
        params: {
          email: normalizedEmail,
        },
      });
    } catch (error: unknown) {
      const authError = error as {
        code?: string;
        message?: string;
      };

      if (
        authError?.code === 'over_email_send_rate_limit' ||
        authError?.code === 'over_request_rate_limit'
      ) {
        setErrorMessage(
          'Terlalu banyak permintaan. Tunggu beberapa saat dan coba lagi.'
        );
      } else {
        setErrorMessage(
          'Permintaan belum dapat diproses. Silakan coba lagi.'
        );
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            style={styles.backButton}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="Kembali"
            onPress={() => router.replace('/login')}
          >
            <ArrowLeft size={24} color={PRIMARY} />
          </Pressable>

          <View style={styles.branding}>
            <Logo size="small" />
          </View>

          <View style={styles.iconContainer}>
            <KeyRound size={48} color={PRIMARY} />
          </View>

          <Text style={styles.title}>
            Lupa kata sandi?
          </Text>

          <Text style={styles.subtitle}>
            Jangan khawatir. Masukkan alamat email
            akunmu untuk mendapatkan kode pemulihan
            kata sandi.
          </Text>

          <Text style={styles.label}>
            Alamat email
          </Text>

          <View style={styles.inputContainer}>
            <Mail size={20} color={MUTED} />

            <TextInput
              style={styles.input}
              placeholder="nama@email.com"
              placeholderTextColor={MUTED}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              editable={!loading}
              accessibilityLabel="Alamat email"
            />
          </View>

          {errorMessage !== '' && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>
                {errorMessage}
              </Text>
            </View>
          )}

          <Pressable
            style={[
              styles.submitButton,
              loading && styles.buttonDisabled,
            ]}
            disabled={loading}
            accessibilityRole="button"
            onPress={handleSendOtp}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitText}>
                Kirim kode OTP
              </Text>
            )}
          </Pressable>

          <Pressable
            style={styles.loginButton}
            disabled={loading}
            onPress={() => router.replace('/login')}
          >
            <Text style={styles.loginText}>
              Kembali ke halaman masuk
            </Text>
          </Pressable>

          <View style={styles.securityBox}>
            <ShieldCheck size={24} color={PRIMARY} />

            <Text style={styles.securityText}>
              Kami akan mengirimkan kode pemulihan
              jika email tersebut terdaftar.
              Jangan bagikan kode kepada siapa pun.
            </Text>
          </View>

          <Text style={styles.footer}>
            Temukan. Pinjam. Berbagi.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BACKGROUND,
  },

  flex: {
    flex: 1,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 32,
  },

  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#E3F1E8',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },

  branding: {
    alignItems: 'flex-start',
    marginBottom: 28,
  },

  iconContainer: {
    width: 110,
    height: 110,
    borderRadius: 28,
    backgroundColor: '#DDF4A5',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 28,
  },

  title: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 30,
    lineHeight: 40,
    letterSpacing: -1,
    color: TEXT,
  },

  subtitle: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    lineHeight: 23,
    color: MUTED,
    marginTop: 8,
    marginBottom: 28,
  },

  label: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 13,
    color: TEXT,
    marginBottom: 8,
  },

  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 14,
    minHeight: 54,
    paddingHorizontal: 14,
    gap: 12,
    marginBottom: 20,
  },

  input: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    color: TEXT,
    paddingVertical: 14,
  },

  errorBox: {
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },

  errorText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    lineHeight: 19,
    color: '#B91C1C',
  },

  submitButton: {
    minHeight: 54,
    borderRadius: 14,
    backgroundColor: PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
  },

  buttonDisabled: {
    opacity: 0.65,
  },

  submitText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 15,
    color: '#FFFFFF',
  },

  loginButton: {
    alignItems: 'center',
    marginVertical: 24,
  },

  loginText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 13,
    color: PRIMARY,
  },

  securityBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E7F0E5',
    padding: 16,
    borderRadius: 14,
    gap: 12,
  },

  securityText: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    lineHeight: 19,
    color: PRIMARY,
  },

  footer: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    color: MUTED,
    textAlign: 'center',
    marginTop: 28,
  },
});
