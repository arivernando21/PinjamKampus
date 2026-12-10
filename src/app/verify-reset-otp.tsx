
import {
  useEffect,
  useRef,
  useState,
  type ComponentRef,
} from 'react';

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

import {
  useLocalSearchParams,
  useRouter,
} from 'expo-router';

import {
  ArrowLeft,
  MailCheck,
  ShieldCheck,
} from 'lucide-react-native';

import Logo from '../components/branding/Logo';
import { authService } from '../services/auth.service';
import { isValidEmail } from '../utils/validation';

import {
  startPasswordRecovery,
  preparePasswordRecovery,
} from '../utils/password-recovery';

const PRIMARY = '#167D57';
const BACKGROUND = '#F7F9F3';
const TEXT = '#192D24';
const MUTED = '#64748B';
const BORDER = '#D6E1D7';

const OTP_LENGTH = 8;
const RESEND_SECONDS = 60;

export default function VerifyResetOtpScreen() {
  const router = useRouter();

  const params = useLocalSearchParams<{
    email?: string;
  }>();

  const email =
    typeof params.email === 'string'
      ? params.email.trim().toLowerCase()
      : '';

  const inputRef =
    useRef<ComponentRef<typeof TextInput>>(null);

  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const [countdown, setCountdown] =
    useState(RESEND_SECONDS);

  const [errorMessage, setErrorMessage] =
    useState('');

  const [successMessage, setSuccessMessage] =
    useState('');

  useEffect(() => {
    if (countdown <= 0) return;

    const timer = setTimeout(() => {
      setCountdown((previous) =>
        Math.max(previous - 1, 0)
      );
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown]);

  async function handleVerifyOtp() {
    if (loading || resending) return;

    setErrorMessage('');
    setSuccessMessage('');

    if (!isValidEmail(email)) {
      setErrorMessage(
        'Alamat email tidak valid. Ulangi proses pemulihan.'
      );
      return;
    }

    if (otp.length !== OTP_LENGTH) {
      setErrorMessage(
        'Masukkan kode OTP 8 digit.'
      );
      return;
    }

    try {
      setLoading(true);

      await preparePasswordRecovery();

      const data =
        await authService.verifyRecoveryOtp(
          email,
          otp
        );

      if (!data.session || !data.user) {
        setErrorMessage(
          'Session pemulihan tidak berhasil dibuat.'
        );
        return;
      }

      startPasswordRecovery(
        data.user.id,
        data.session.access_token
      );

      router.replace('/reset-password');

    } catch (error: unknown) {
      const authError = error as {
        code?: string;
        message?: string;
      };

      switch (authError?.code) {
        case 'otp_expired':
          setErrorMessage(
            'Kode OTP salah atau sudah kedaluwarsa.'
          );
          break;

        case 'over_request_rate_limit':
          setErrorMessage(
            'Terlalu banyak percobaan. Coba lagi nanti.'
          );
          break;

        default:
          setErrorMessage(
            'Kode tidak dapat diverifikasi. Periksa kembali kode OTP.'
          );
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    if (
      countdown > 0 ||
      resending ||
      loading
    ) {
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');

    if (!isValidEmail(email)) {
      setErrorMessage(
        'Alamat email tidak valid.'
      );
      return;
    }

    try {
      setResending(true);

      await authService.requestPasswordReset(
        email
      );

      setOtp('');
      setCountdown(RESEND_SECONDS);

      setSuccessMessage(
        'Jika email terdaftar, kode pemulihan baru akan dikirim.'
      );

    } catch {
      setErrorMessage(
        'Kode belum dapat dikirim ulang. Tunggu beberapa saat dan coba lagi.'
      );
    } finally {
      setResending(false);
    }
  }

  const busy = loading || resending;

  const countdownText =
    `00:${String(countdown).padStart(2, '0')}`;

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
            disabled={busy}
            onPress={() =>
              router.replace('/forgot-password')
            }
            accessibilityRole="button"
            accessibilityLabel="Kembali"
          >
            <ArrowLeft
              size={24}
              color={PRIMARY}
            />
          </Pressable>

          <View style={styles.branding}>
            <Logo size="small" />
          </View>

          <View style={styles.iconContainer}>
            <MailCheck
              size={48}
              color={PRIMARY}
            />
          </View>

          <Text style={styles.title}>
            Cek email kamu!
          </Text>

          <Text style={styles.subtitle}>
            Masukkan kode pemulihan 8 digit
            yang dikirimkan ke alamat email
            berikut.
          </Text>

          <Text style={styles.email}>
            {email || 'Email tidak tersedia'}
          </Text>

          <Text style={styles.label}>
            Kode pemulihan
          </Text>

          <Pressable
            style={styles.otpRow}
            onPress={() =>
              inputRef.current?.focus()
            }
            disabled={busy}
          >
            {Array.from({
              length: OTP_LENGTH,
            }).map((_, index) => (
              <View
                key={index}
                style={[
                  styles.otpBox,
                  otp.length === index &&
                    styles.otpBoxActive,
                  otp[index] &&
                    styles.otpBoxFilled,
                ]}
              >
                <Text style={styles.otpText}>
                  {otp[index] || '–'}
                </Text>
              </View>
            ))}
          </Pressable>

          <TextInput
            ref={inputRef}
            style={styles.hiddenInput}
            value={otp}
            onChangeText={(value) => {
              setOtp(
                value
                  .replace(/\D/g, '')
                  .slice(0, OTP_LENGTH)
              );

              setErrorMessage('');
            }}
            keyboardType="number-pad"
            maxLength={OTP_LENGTH}
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            editable={!busy}
            accessibilityLabel="Kode pemulihan 8 digit"
          />

          {errorMessage !== '' && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>
                {errorMessage}
              </Text>
            </View>
          )}

          {successMessage !== '' && (
            <View style={styles.successBox}>
              <Text style={styles.successText}>
                {successMessage}
              </Text>
            </View>
          )}

          <Pressable
            style={[
              styles.submitButton,
              busy && styles.buttonDisabled,
            ]}
            disabled={busy}
            onPress={handleVerifyOtp}
            accessibilityRole="button"
          >
            {loading ? (
              <ActivityIndicator
                color="#FFFFFF"
              />
            ) : (
              <Text style={styles.submitText}>
                Verifikasi kode
              </Text>
            )}
          </Pressable>

          <Text style={styles.resendLabel}>
            Belum menerima kode?
          </Text>

          <Pressable
            style={styles.resendButton}
            disabled={countdown > 0 || busy}
            onPress={handleResendOtp}
          >
            {resending ? (
              <ActivityIndicator
                color={PRIMARY}
              />
            ) : (
              <Text
                style={[
                  styles.resendText,
                  countdown > 0 && {
                    color: MUTED,
                  },
                ]}
              >
                {countdown > 0
                  ? `Kirim ulang dalam ${
                      countdown === 60
                        ? '01:00'
                        : countdownText
                    }`
                  : 'Kirim ulang kode'}
              </Text>
            )}
          </Pressable>

          <View style={styles.securityBox}>
            <ShieldCheck
              size={24}
              color={PRIMARY}
            />

            <Text style={styles.securityText}>
              Jangan bagikan kode pemulihan
              kepada siapa pun, termasuk pihak
              yang mengaku sebagai tim
              PinjamKampus.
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
    justifyContent: 'center',
    alignItems: 'center',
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
  },

  email: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 14,
    color: PRIMARY,
    marginTop: 8,
    marginBottom: 28,
  },

  label: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 13,
    color: TEXT,
    marginBottom: 12,
  },

  otpRow: {
    flexDirection: 'row',
    gap: 5,
    marginBottom: 24,
  },

  otpBox: {
    flex: 1,
    minWidth: 0,
    height: 52,
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  otpBoxActive: {
    borderWidth: 2,
    borderColor: PRIMARY,
  },

  otpBoxFilled: {
    borderColor: PRIMARY,
    backgroundColor: '#E7F0E5',
  },

  otpText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 19,
    color: TEXT,
  },

  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: 1,
    height: 1,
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

  successBox: {
    backgroundColor: '#E7F0E5',
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
  },

  successText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    lineHeight: 19,
    color: PRIMARY,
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

  resendLabel: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 13,
    color: MUTED,
    textAlign: 'center',
    marginTop: 24,
  },

  resendButton: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 24,
    paddingVertical: 6,
  },

  resendText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 13,
    color: PRIMARY,
  },

  securityBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#E7F0E5',
    borderRadius: 14,
    padding: 16,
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
