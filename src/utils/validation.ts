
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    email.trim()
  );
}

export function getPasswordRequirements(password: string) {
  return {
    minLength: password.length >= 8,
    hasUppercase: /[A-Z]/.test(password),
    hasLowercase: /[a-z]/.test(password),
    hasNumber: /[0-9]/.test(password),
  };
}

export function isValidPassword(password: string): boolean {
  const requirements = getPasswordRequirements(password);

  return Object.values(requirements).every(Boolean);
}

export function getPasswordStrength(password: string) {
  if (!password) {
    return {
      score: 0,
      label: '',
      color: '#CBD5E1',
    };
  }

  const requirements = getPasswordRequirements(password);

  const score = Object.values(requirements).filter(
    Boolean
  ).length;

  if (score <= 2) {
    return {
      score,
      label: 'Lemah',
      color: '#DC2626',
    };
  }

  if (score === 3) {
    return {
      score,
      label: 'Sedang',
      color: '#D97706',
    };
  }

  return {
    score,
    label: 'Memenuhi ketentuan',
    color: '#167D57',
  };
}
