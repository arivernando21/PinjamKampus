
type RecoveryState = {
  userId: string;
  accessToken: string;
  expiresAt: number;
};

let recoveryState: RecoveryState | null = null;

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

export function clearPasswordRecovery() {
  recoveryState = null;
}
