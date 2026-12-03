
import { useState } from 'react';

import {
  ActivityIndicator,
  BackHandler,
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
import { useRouter, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import {
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2,
  Circle,
  ShieldCheck,
} from 'lucide-react-native';

import Logo from '../components/branding/Logo';
import { authService } from '../services/auth.service';
import { useAuth } from '../providers/AuthProvider';

import {
  isPasswordRecoveryValid,
  clearPasswordRecovery,
} from '../utils/password-recovery';

const PRIMARY = '#167D57';
const BACKGROUND = '#F7F9F3';
const TEXT = '#192D24';
const MUTED = '#64748B';

export default function ResetPasswordScreen() {
  const router = useRouter();
  const { session, isLoading } = useAuth();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordUpdated, setPasswordUpdated] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const requirements = [
    {
      label: 'Minimal 8 karakter',
      valid: password.length >= 8,
    },
    {
      label: 'Memiliki huruf kapital dan kecil',
      valid: /[A-Z]/.test(password) && /[a-z]/.test(password),
    },
    {
      label: 'Memiliki angka',
      valid: /[0-9]/.test(password),
    },
    {
      label: 'Konfirmasi kata sandi cocok',
      valid:
        password.length > 0 &&
        password === confirmPassword,
    },
  ];

  const allValid = requirements.every(
    (item) => item.valid
  );

  const recoveryValid =
    !!session &&
    isPasswordRecoveryValid(
      session.user.id,
      session.access_token
    );

  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        () => true
      );

      return () => subscription.remove();
    }, [])
  );

  async function finishRecovery() {
    await authService.logout();
    clearPasswordRecovery();
    router.replace('/password-reset-success');
  }

  async function handleCancel() {
    if (loading) return;

    try {
      setLoading(true);
      setErrorMessage('');

      await authService.logout();
      clearPasswordRecovery();

      router.replace('/login');
    } catch {
      setErrorMessage(
        'Gagal mengakhiri session. Silakan coba lagi.'
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword() {
    if (loading) return;

    setErrorMessage('');

    try {
      setLoading(true);

      if (passwordUpdated) {
        await finishRecovery();
        return;
      }

      if (!allValid) {
        setErrorMessage(
          'Pastikan semua persyaratan kata sandi terpenuhi.'
        );
        return;
      }

      const currentSession =
        await authService.getSession();

      if (
        !currentSession ||
        !isPasswordRecoveryValid(
          currentSession.user.id,
          currentSession.access_token
        )
      ) {
        setErrorMessage(
          'Session pemulihan sudah tidak valid. Ulangi proses pemulihan.'
        );
        return;
      }

      await authService.resetPassword(password);

      setPasswordUpdated(true);
      setPassword('');
      setConfirmPassword('');

      await finishRecovery();

    } catch (error: unknown) {
      const authError = error as {
        code?: string;
      };

      switch (authError?.code) {
        case 'same_password':
          setErrorMessage(
            'Gunakan kata sandi yang berbeda dari sebelumnya.'
          );
          break;

        case 'weak_password':
          setErrorMessage(
            'Kata sandi belum memenuhi persyaratan keamanan.'
          );
          break;

        default:
          setErrorMessage(
            'Proses belum selesai. Silakan coba lagi.'
          );
      }
    } finally {
      setLoading(false);
    }
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator
          size="large"
          color={PRIMARY}
        />
      </SafeAreaView>
    );
  }

  if (!recoveryValid && !loading && !passwordUpdated) {
    return (
      <SafeAreaView style={styles.centered}>
        <ShieldCheck size={64} color={PRIMARY} />

        <Text style={styles.title}>
          Session pemulihan tidak valid
        </Text>

        <Text style={styles.subtitle}>
          Silakan ulangi proses pemulihan kata sandi
          untuk menjaga keamanan akunmu.
        </Text>

        {!!errorMessage && (
          <Text style={styles.errorText}>
            {errorMessage}
          </Text>
        )}

        <Pressable
          style={styles.submitButton}
          onPress={handleCancel}
        >
          <Text style={styles.submitText}>
            Kembali ke halaman masuk
          </Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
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
          <View style={styles.branding}>
            <Logo size="small" />
          </View>

          <View style={styles.iconContainer}>
            <LockKeyhole size={48} color={PRIMARY} />
          </View>

          <Text style={styles.title}>
            Kata sandi baru
          </Text>

          <Text style={styles.subtitle}>
            Buat kata sandi yang kuat untuk melindungi
            akun PinjamKampus kamu.
          </Text>

          <Text style={styles.label}>
            Kata sandi baru
          </Text>

          <View style={styles.inputContainer}>
            <LockKeyhole size={20} color={MUTED} />

            <TextInput
              style={styles.input}
              placeholder="Masukkan kata sandi baru"
              placeholderTextColor={MUTED}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              editable={!loading && !passwordUpdated}
            />

            <Pressable
              hitSlop={10}
              onPress={() =>
                setShowPassword(!showPassword)
              }
              accessibilityLabel="Tampilkan atau sembunyikan kata sandi"
            >
              {showPassword ? (
                <EyeOff size={20} color={MUTED} />
              ) : (
                <Eye size={20} color={MUTED} />
              )}
            </Pressable>
          </View>

          <Text style={styles.label}>
            Konfirmasi kata sandi
          </Text>

          <View style={styles.inputContainer}>
            <LockKeyhole size={20} color={MUTED} />

            <TextInput
              style={styles.input}
              placeholder="Ulangi kata sandi baru"
              placeholderTextColor={MUTED}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry={!showConfirm}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              editable={!loading && !passwordUpdated}
            />

            <Pressable
              hitSlop={10}
              onPress={() =>
                setShowConfirm(!showConfirm)
              }
              accessibilityLabel="Tampilkan atau sembunyikan konfirmasi kata sandi"
            >
              {showConfirm ? (
                <EyeOff size={20} color={MUTED} />
              ) : (
                <Eye size={20} color={MUTED} />
              )}
            </Pressable>
          </View>

          {!passwordUpdated && (
            <View style={styles.requirementBox}>
              <Text style={styles.requirementTitle}>
                Persyaratan kata sandi
              </Text>

              {requirements.map((item) => (
                <View
                  key={item.label}
                  style={styles.requirementRow}
                >
                  {item.valid ? (
                    <CheckCircle2
                      size={17}
                      color={PRIMARY}
                    />
                  ) : (
                    <Circle size={17} color={MUTED} />
                  )}

                  <Text
                    style={[
                      styles.requirementText,
                      item.valid && {
                        color: PRIMARY,
                      },
                    ]}
                  >
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {passwordUpdated && (
            <View style={styles.requirementBox}>
              <Text style={styles.requirementTitle}>
                Kata sandi sudah diperbarui.
                Selesaikan proses keluar dari session.
              </Text>
            </View>
          )}

          {!!errorMessage && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>
                {errorMessage}
              </Text>
            </View>
          )}

          <Pressable
            style={[
              styles.submitButton,
              loading && { opacity: 0.65 },
            ]}
            disabled={loading}
            onPress={handleResetPassword}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitText}>
                {passwordUpdated
                  ? 'Selesaikan proses'
                  : 'Simpan kata sandi'}
              </Text>
            )}
          </Pressable>

          <Pressable
            style={styles.cancelButton}
            disabled={loading}
            onPress={handleCancel}
          >
            <Text style={styles.cancelText}>
              {passwordUpdated
                ? 'Kembali ke halaman masuk'
                : 'Batalkan pemulihan'}
            </Text>
          </Pressable>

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

  centered: {
    flex: 1,
    backgroundColor: BACKGROUND,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 20,
  },

  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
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
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },

  title: {
    fontFamily: 'PlusJakartaSans_800ExtraBold',
    fontSize: 30,
    lineHeight: 40,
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
    borderColor: '#D6E1D7',
    borderRadius: 14,
    minHeight: 54,
    paddingHorizontal: 14,
    gap: 12,
    marginBottom: 18,
  },

  input: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 14,
    color: TEXT,
    paddingVertical: 14,
  },

  requirementBox: {
    backgroundColor: '#E7F0E5',
    padding: 16,
    borderRadius: 14,
    gap: 10,
    marginBottom: 24,
  },

  requirementTitle: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 13,
    color: PRIMARY,
    marginBottom: 4,
  },

  requirementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  requirementText: {
    flex: 1,
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    color: MUTED,
  },

  errorBox: {
    backgroundColor: '#FEE2E2',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },

  errorText: {
    fontFamily: 'PlusJakartaSans_500Medium',
    fontSize: 12,
    lineHeight: 19,
    color: '#B91C1C',
  },

  submitButton: {
    width: '100%',
    minHeight: 54,
    backgroundColor: PRIMARY,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },

  submitText: {
    fontFamily: 'PlusJakartaSans_700Bold',
    fontSize: 15,
    color: '#FFFFFF',
  },

  cancelButton: {
    alignItems: 'center',
    paddingVertical: 20,
  },

  cancelText: {
    fontFamily: 'PlusJakartaSans_600SemiBold',
    fontSize: 13,
    color: PRIMARY,
  },

  footer: {
    fontFamily: 'PlusJakartaSans_400Regular',
    fontSize: 12,
    color: MUTED,
    textAlign: 'center',
    marginTop: 12,
  },
});
