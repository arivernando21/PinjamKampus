import * as Crypto from "expo-crypto";
import { File } from "expo-file-system";

import { supabase } from "../lib/supabase";

import {
    PILOT_UNIVERSITY,
    type StudentIdentity,
    type StudentVerification,
    type VerificationStatus,
} from "../types/student-verification";

const BUCKET_NAME = "student-ktm";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

type KtmImage = {
  uri: string;
};

async function getAuthenticatedUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    throw new Error("Sesi tidak valid. Silakan masuk kembali.");
  }

  if (!data.user.email_confirmed_at) {
    throw new Error("Silakan verifikasi email terlebih dahulu.");
  }

  return data.user.id;
}

function validateIdentity(identity: StudentIdentity): StudentIdentity {
  const cleanedIdentity = {
    full_name: identity.full_name.trim(),
    nim: identity.nim.trim(),
    university: identity.university.trim(),
    faculty: identity.faculty.trim(),
    study_program: identity.study_program.trim(),
  };

  if (
    !cleanedIdentity.full_name ||
    !cleanedIdentity.faculty ||
    !cleanedIdentity.study_program
  ) {
    throw new Error("Lengkapi seluruh data identitas mahasiswa.");
  }

  if (!/^[0-9]{14}$/.test(cleanedIdentity.nim)) {
    throw new Error("NIM harus terdiri dari tepat 14 digit angka.");
  }

  if (cleanedIdentity.university !== PILOT_UNIVERSITY) {
    throw new Error("Universitas belum didukung.");
  }

  return cleanedIdentity;
}

function detectImageType(bytes: Uint8Array) {
  // JPEG
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return {
      mimeType: "image/jpeg",
      extension: "jpg",
    };
  }

  // PNG
  const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];

  if (
    bytes.length >= 8 &&
    pngSignature.every((value, index) => bytes[index] === value)
  ) {
    return {
      mimeType: "image/png",
      extension: "png",
    };
  }

  // WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 82 &&
    bytes[1] === 73 &&
    bytes[2] === 70 &&
    bytes[3] === 70 &&
    bytes[8] === 87 &&
    bytes[9] === 69 &&
    bytes[10] === 66 &&
    bytes[11] === 80
  ) {
    return {
      mimeType: "image/webp",
      extension: "webp",
    };
  }

  throw new Error("Format foto tidak didukung. Gunakan JPG, PNG, atau WEBP.");
}

async function uploadKtm(userId: string, image: KtmImage): Promise<string> {
  const file = new File(image.uri);

  if (!file.exists) {
    throw new Error("File foto tidak ditemukan.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran foto maksimal 5 MB.");
  }

  const buffer = await file.arrayBuffer();

  if (buffer.byteLength === 0 || buffer.byteLength > MAX_FILE_SIZE) {
    throw new Error("Ukuran file foto tidak valid.");
  }

  const { mimeType, extension } = detectImageType(new Uint8Array(buffer));

  const fileName = `${Crypto.randomUUID()}.${extension}`;

  const filePath = `${userId}/${fileName}`;

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, buffer, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) {
    throw new Error(`Gagal mengunggah foto KTM: ${error.message}`);
  }

  return data.path;
}

async function getLatestVerification(): Promise<StudentVerification | null> {
  const userId = await getAuthenticatedUserId();

  const { data, error } = await supabase
    .from("student_verifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", {
      ascending: false,
    })
    .order("id", {
      ascending: false,
    })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(`Gagal mengambil status verifikasi: ${error.message}`);
  }

  return data as StudentVerification | null;
}

async function getVerificationStatus(): Promise<VerificationStatus> {
  const verification = await getLatestVerification();

  return verification?.status ?? "unverified";
}

async function submitVerification(
  identity: StudentIdentity,
  image: KtmImage,
): Promise<StudentVerification> {
  const userId = await getAuthenticatedUserId();

  const validatedIdentity = validateIdentity(identity);

  const latest = await getLatestVerification();

  if (latest?.status === "pending") {
    throw new Error("Pengajuan sebelumnya masih diperiksa.");
  }

  if (latest?.status === "verified") {
    throw new Error("Identitas mahasiswa sudah terverifikasi.");
  }

  const ktmPath = await uploadKtm(userId, image);

  const { data, error } = await supabase
    .from("student_verifications")
    .insert({
      user_id: userId,
      ...validatedIdentity,
      ktm_path: ktmPath,
      status: "pending",
    })
    .select("*")
    .single();

  if (error) {
    // Storage currently has no DELETE policy.
    // Unreferenced files require admin cleanup.
    if (error.code === "23505") {
      throw new Error(
        "Pengajuan aktif sudah tersedia. Silakan periksa status verifikasi.",
      );
    }

    throw new Error(`Gagal menyimpan pengajuan: ${error.message}`);
  }

  return data as StudentVerification;
}

async function resubmitVerification(
  identity: StudentIdentity,
  image: KtmImage,
): Promise<StudentVerification> {
  const latest = await getLatestVerification();

  if (latest?.status !== "rejected") {
    throw new Error(
      "Pengajuan ulang hanya tersedia setelah verifikasi ditolak.",
    );
  }

  return submitVerification(identity, image);
}

export const studentVerificationService = {
  submitVerification,
  getLatestVerification,
  getVerificationStatus,
  resubmitVerification,
};
