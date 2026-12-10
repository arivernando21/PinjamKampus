import type { StudentIdentity } from "../types/student-verification";

type VerificationDraft = {
  userId: string;
  identity: StudentIdentity;
};

let draft: VerificationDraft | null = null;

export function saveStudentIdentityDraft(
  userId: string,
  identity: StudentIdentity,
) {
  draft = {
    userId,
    identity: { ...identity },
  };
}

export function getStudentIdentityDraft(
  userId: string,
): StudentIdentity | null {
  if (!draft || draft.userId !== userId) {
    return null;
  }

  return { ...draft.identity };
}

export function clearStudentIdentityDraft() {
  draft = null;
}
