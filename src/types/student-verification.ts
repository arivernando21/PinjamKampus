export type VerificationStatus =
  | "unverified"
  | "pending"
  | "verified"
  | "rejected";

export interface StudentIdentity {
  full_name: string;
  nim: string;
  university: string;
  faculty: string;
  study_program: string;
}

export interface StudentVerification extends StudentIdentity {
  id: string;
  user_id: string;
  ktm_path: string;
  status: Exclude<VerificationStatus, "unverified">;
  rejection_reason: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at: string;
}

export const PILOT_UNIVERSITY = "Universitas Sriwijaya";
