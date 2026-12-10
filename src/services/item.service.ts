
import * as Crypto from "expo-crypto";
import { File } from "expo-file-system";

import { supabase } from "../lib/supabase";

import {
  ITEM_CATEGORIES,
  ITEM_CONDITIONS,
  type CreateItemInput,
  type Item,
  type ItemImage,
} from "../types/item";

const BUCKET_NAME = "item-images";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

async function getVerifiedUserId(): Promise<string> {
  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    throw new Error(
      "Sesi tidak valid. Silakan masuk kembali.",
    );
  }

  if (!data.user.email_confirmed_at) {
    throw new Error(
      "Silakan verifikasi email terlebih dahulu.",
    );
  }

  const {
    data: isVerified,
    error: verificationError,
  } = await supabase.rpc("is_verified_student");

  if (verificationError) {
    throw new Error(
      "Gagal memeriksa status verifikasi mahasiswa.",
    );
  }

  if (isVerified !== true) {
    throw new Error(
      "Hanya mahasiswa terverifikasi yang dapat mengakses barang.",
    );
  }

  return data.user.id;
}

function validateItem(
  input: CreateItemInput,
): CreateItemInput {
  const cleaned = {
    ...input,
    name: input.name.trim(),
    description: input.description.trim(),
    pickup_location: input.pickup_location.trim(),
  };

  if (
    cleaned.name.length < 3 ||
    cleaned.name.length > 100
  ) {
    throw new Error(
      "Nama barang harus terdiri dari 3–100 karakter.",
    );
  }

  if (
    cleaned.description.length < 10 ||
    cleaned.description.length > 1000
  ) {
    throw new Error(
      "Deskripsi harus terdiri dari 10–1000 karakter.",
    );
  }

  if (!ITEM_CATEGORIES.includes(cleaned.category)) {
    throw new Error("Kategori barang tidak valid.");
  }

  if (!ITEM_CONDITIONS.includes(cleaned.condition)) {
    throw new Error("Kondisi barang tidak valid.");
  }

  if (
    cleaned.pickup_location.length < 3 ||
    cleaned.pickup_location.length > 150
  ) {
    throw new Error(
      "Titik pengambilan barang tidak valid.",
    );
  }

  if (
    !Number.isFinite(cleaned.latitude) ||
    !Number.isFinite(cleaned.longitude) ||
    cleaned.latitude < -90 ||
    cleaned.latitude > 90 ||
    cleaned.longitude < -180 ||
    cleaned.longitude > 180
  ) {
    throw new Error("Koordinat lokasi tidak valid.");
  }

  return cleaned;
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
  const pngSignature = [
    137, 80, 78, 71, 13, 10, 26, 10,
  ];

  if (
    bytes.length >= 8 &&
    pngSignature.every(
      (value, index) => bytes[index] === value,
    )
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

  throw new Error(
    "Format foto tidak didukung. Gunakan JPG, PNG, atau WEBP.",
  );
}

async function uploadItemImage(
  userId: string,
  image: ItemImage,
): Promise<string> {
  const file = new File(image.uri);

  if (!file.exists) {
    throw new Error("File foto tidak ditemukan.");
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new Error("Ukuran foto maksimal 5 MB.");
  }

  const buffer = await file.arrayBuffer();

  if (
    buffer.byteLength === 0 ||
    buffer.byteLength > MAX_FILE_SIZE
  ) {
    throw new Error("Ukuran file foto tidak valid.");
  }

  const { mimeType, extension } =
    detectImageType(new Uint8Array(buffer));

  const filePath =
    `${userId}/${Crypto.randomUUID()}.${extension}`;

  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(filePath, buffer, {
      contentType: mimeType,
      upsert: false,
    });

  if (error) {
    throw new Error(
      `Gagal mengunggah foto barang: ${error.message}`,
    );
  }

  return data.path;
}

async function createItem(
  input: CreateItemInput,
  image: ItemImage,
): Promise<Item> {
  const userId = await getVerifiedUserId();

  const validated = validateItem(input);

  const imagePath = await uploadItemImage(
    userId,
    image,
  );

  const { data, error } = await supabase
    .from("items")
    .insert({
      ...validated,
      owner_id: userId,
      image_path: imagePath,
      status: "available",
    })
    .select("*")
    .single();

  if (error) {
    // Foto yang tidak memiliki record barang
    // perlu dibersihkan oleh admin.
    throw new Error(
      `Gagal mempublikasikan barang: ${error.message}`,
    );
  }

  return data as Item;
}

async function getAvailableItems(): Promise<Item[]> {
  await getVerifiedUserId();

  const { data, error } = await supabase
    .from("items")
    .select("*")
    .eq("status", "available")
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    throw new Error(
      `Gagal mengambil katalog: ${error.message}`,
    );
  }

  return (data ?? []) as Item[];
}

async function getMyItems(): Promise<Item[]> {
  const userId = await getVerifiedUserId();

  const { data, error } = await supabase
    .from("items")
    .select("*")
    .eq("owner_id", userId)
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    throw new Error(
      `Gagal mengambil barang milikmu: ${error.message}`,
    );
  }

  return (data ?? []) as Item[];
}

async function getItemById(
  itemId: string,
): Promise<Item> {
  await getVerifiedUserId();

  const { data, error } = await supabase
    .from("items")
    .select("*")
    .eq("id", itemId)
    .single();

  if (error) {
    throw new Error(
      "Barang tidak ditemukan atau tidak dapat diakses.",
    );
  }

  return data as Item;
}

async function getImageUrl(
  imagePath: string,
): Promise<string> {
  const { data, error } = await supabase.storage
    .from(BUCKET_NAME)
    .createSignedUrl(imagePath, 3600);

  if (error) {
    throw new Error(
      `Gagal mengambil foto barang: ${error.message}`,
    );
  }

  return data.signedUrl;
}

export const itemService = {
  createItem,
  getAvailableItems,
  getMyItems,
  getItemById,
  getImageUrl,
};
