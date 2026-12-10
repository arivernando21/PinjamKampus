
import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
  ArrowLeft,
  MailCheck,
  ShieldCheck,
} from 'lucide-react-native';

import { supabase } from '../lib/supabase';

const OTP_LENGTH = 8;
const RESEND_INTERVAL = 60;

export default function VerifyEmailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ email: string }>();

  const email =
    typeof params.email === 'string'
      ? params.email.trim().toLowerCase()
      : '';

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(60);
  const [errorMessage, setErrorMessage] = useState('');

    const inputRef = useRef<
        React.ComponentRef<typeof TextInput>
    >(null);

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  const handleVerify = async () => {
    if (loading || resending) return;

    setErrorMessage('');

    if (!email) {
      setErrorMessage(
        'Alamat email tidak ditemukan. Silakan daftar kembali.'
      );
      return;
    }

    if (otp.length !== OTP_LENGTH) {
      setErrorMessage(
        'Masukkan 8 digit kode verifikasi.'
      );
      return;
    }

    try {
      setLoading(true);

      const { error } = await supabase.auth.verifyOtp({
        email,
        token: otp,
        type: 'email',
      });

      if (error) {
        setErrorMessage(
          'Verifikasi gagal. Pastikan kode benar dan belum kedaluwarsa.'
        );
        return;
      }

      router.replace('/email-verified');
    } catch {
      setErrorMessage(
        'Terjadi kesalahan koneksi. Silakan coba lagi.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || resending || loading) return;

    if (!email) {
      setErrorMessage('Alamat email tidak ditemukan.');
      return;
    }

    try {
      setResending(true);
      setErrorMessage('');

      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
      });

      if (error) {
        setErrorMessage(
          'Kode gagal dikirim ulang. Silakan coba beberapa saat lagi.'
        );
        return;
      }

      setOtp('');
      setCountdown(RESEND_INTERVAL);

      Alert.alert(
        'Kode dikirim!',
        'Silakan periksa kotak masuk email kamu.'
      );
    } catch {
      setErrorMessage(
        'Terjadi kesalahan koneksi.'
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={
          Platform.OS === 'ios' ? 'padding' : undefined
        }
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.header}>
            <Pressable
              style={styles.backButton}
              accessibilityLabel="Kembali"
              onPress={() => {
                if (router.canGoBack()) {
                  router.back();
                } else {
                  router.replace('/register');
                }
              }}
            >
              <ArrowLeft size={24} color="#167D57" />
            </Pressable>

            <Text style={styles.headerText}>
              Verifikasi akun
            </Text>
          </View>

          <View style={styles.illustration}>
            <MailCheck
              size={68}
              color="#167D57"
              strokeWidth={1.7}
            />
          </View>

          <Text style={styles.title}>
            Cek email kamu!
          </Text>

          <Text style={styles.description}>
            Masukkan 8 digit kode verifikasi yang
            telah dikirimkan ke alamat email berikut.
          </Text>

          <Text style={styles.email}>
            {email || 'Email tidak ditemukan'}
          </Text>

          <Text style={styles.label}>
            Kode verifikasi
          </Text>

          <Pressable
            style={styles.otpContainer}
            onPress={() => inputRef.current?.focus()}
          >
            {Array.from({ length: OTP_LENGTH }).map(
              (_, index) => (
                <View
                  key={index}
                  style={[
                    styles.otpBox,
                    otp.length === index &&
                      styles.activeOtpBox,
                  ]}
                >
                  <Text style={styles.otpText}>
                    {otp[index] || '–'}
                  </Text>
                </View>
              )
            )}
          </Pressable>

          <TextInput
            ref={inputRef}
            style={styles.hiddenInput}
            value={otp}
            accessibilityLabel="Kode verifikasi 8 digit"
            onChangeText={(value) => {
              setOtp(
                value.replace(/\D/g, '').slice(0, OTP_LENGTH)
              );
              setErrorMessage('');
            }}
            keyboardType="number-pad"
            maxLength={OTP_LENGTH}
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            caretHidden
          />

          <Text style={styles.hint}>
            Kode berlaku selama 10 menit.
          </Text>

          {errorMessage ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>
                {errorMessage}
              </Text>
            </View>
          ) : null}

          <Pressable
            style={[
              styles.primaryButton,
              (otp.length !== OTP_LENGTH ||
                loading ||
                resending ||
                !email) &&
                styles.disabledButton,
            ]}
            disabled={
              otp.length !== OTP_LENGTH ||
              loading ||
              resending ||
              !email
            }
            onPress={handleVerify}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>
                Verifikasi email
              </Text>
            )}
          </Pressable>

          <View style={styles.resendContainer}>
            <Text style={styles.description}>
              Belum menerima kode?
            </Text>

            <Pressable
              disabled={
                countdown > 0 ||
                resending ||
                loading ||
                !email
              }
              onPress={handleResend}
            >
              <Text
                style={[
                  styles.resendText,
                  countdown > 0 &&
                    styles.resendDisabled,
                ]}
              >
                {resending
                  ? 'Mengirim kode...'
                  : countdown > 0
                    ? `Kirim ulang dalam ${countdown} detik`
                    : 'Kirim ulang kode'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.securityBox}>
            <ShieldCheck
              size={24}
              color="#167D57"
            />

            <Text style={styles.securityText}>
              Jangan bagikan kode verifikasi kepada
              siapa pun untuk menjaga keamanan akunmu.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F8F1',
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  backButton: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#E3F1E8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerText: {
    color: '#167D57',
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_600SemiBold',
  },
  illustration: {
    width: 128,
    height: 128,
    backgroundColor: '#DDF4A5',
    borderRadius: 36,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
    marginBottom: 36,
  },
  title: {
    fontSize: 30,
    color: '#172B22',
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    lineHeight: 24,
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_400Regular',
  },
  email: {
    color: '#167D57',
    fontSize: 15,
    fontFamily: 'PlusJakartaSans_700Bold',
    marginTop: 8,
    marginBottom: 32,
  },
  label: {
    fontSize: 14,
    color: '#172B22',
    fontFamily: 'PlusJakartaSans_600SemiBold',
    marginBottom: 12,
  },
  otpContainer: {
    flexDirection: 'row',
    gap: 5,
  },
  otpBox: {
    flex: 1,
    height: 52,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE4DE',
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeOtpBox: {
    borderColor: '#167D57',
    borderWidth: 2,
  },
  otpText: {
    color: '#172B22',
    fontSize: 20,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
  },
  hint: {
    fontSize: 12,
    color: '#64748B',
    fontFamily: 'PlusJakartaSans_400Regular',
    marginTop: 12,
  },
  primaryButton: {
    backgroundColor: '#167D57',
    borderRadius: 16,
    minHeight: 56,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 28,
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  resendContainer: {
    alignItems: 'center',
    marginTop: 24,
    gap: 6,
  },
  resendText: {
    color: '#167D57',
    fontSize: 14,
    fontFamily: 'PlusJakartaSans_700Bold',
  },
  resendDisabled: {
    color: '#94A3B8',
  },
  securityBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#E3F1E8',
    padding: 16,
    borderRadius: 16,
    marginTop: 32,
  },
  securityText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 20,
    color: '#167D57',
    fontFamily: 'PlusJakartaSans_500Medium',
  },
  errorBox: {
    padding: 12,
    backgroundColor: '#FEE2E2',
    borderRadius: 12,
    marginTop: 16,
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 13,
    fontFamily: 'PlusJakartaSans_500Medium',
  },
});
