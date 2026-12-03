
import AsyncStorage from '@react-native-async-storage/async-storage';

const RECOVERY_KEY = 'pinjamkampus:password-recovery';

type RecoveryState = {
  userId: string;
  accessToken: string;
  expiresAt: number;
};

let recoveryState: RecoveryState | null = null;

export async function preparePasswordRecovery() {
  await AsyncStorage.setItem(RECOVERY_KEY, 'pending');
}

export function startPasswordRecovery(
  userId: string,
  accessToken: string
) {
  recoveryState = {
    userId,
    accessToken,
    expiresAt: Date.now() + 10 * 60 * 1000,
  };
}

export function isPasswordRecoveryValid(
  userId: string,
  accessToken: string
): boolean {
  return (
    recoveryState !== null &&
    recoveryState.userId === userId &&
    recoveryState.accessToken === accessToken &&
    Date.now() < recoveryState.expiresAt
  );
}

export async function hasPendingPasswordRecovery() {
  const value = await AsyncStorage.getItem(RECOVERY_KEY);

  return value !== null;
}

export async function clearPasswordRecovery() {
  recoveryState = null;

  await AsyncStorage.removeItem(RECOVERY_KEY);
}
