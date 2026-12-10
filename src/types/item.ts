
export const ITEM_CATEGORIES = [
  "Akademik",
  "Elektronik",
  "Buku",
  "Lainnya",
] as const;

export const ITEM_CONDITIONS = [
  "Seperti baru",
  "Baik",
  "Cukup baik",
] as const;

export type ItemCategory =
  (typeof ITEM_CATEGORIES)[number];

export type ItemCondition =
  (typeof ITEM_CONDITIONS)[number];

export type ItemStatus =
  | "available"
  | "borrowed"
  | "unavailable";

export type ItemImage = {
  uri: string;
};

export type PickupLocation = {
  name: string;
  latitude: number;
  longitude: number;
};

export type CreateItemInput = {
  name: string;
  description: string;
  category: ItemCategory;
  condition: ItemCondition;
  pickup_location: string;
  latitude: number;
  longitude: number;
};

export type Item = CreateItemInput & {
  id: string;
  owner_id: string;
  image_path: string;
  status: ItemStatus;
  created_at: string;
  updated_at: string;
};
