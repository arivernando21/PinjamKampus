
import {
  calculateDistance,
  formatDistance,
  type Coordinates,
} from "./distance";

import type {
  CatalogItem,
} from "../hooks/useItemCatalog";

export type NearbyItem = CatalogItem & {
  distanceKm: number;
  distanceLabel: string;
};

export function getNearbyItems(
  items: CatalogItem[],
  coordinates: Coordinates,
): NearbyItem[] {
  return items
    .filter((item) => item.status === "available")
    .flatMap((item): NearbyItem[] => {
      try {
        const distanceKm = calculateDistance(
          coordinates,
          {
            latitude: item.latitude,
            longitude: item.longitude,
          },
        );

        return [
          {
            ...item,
            distanceKm,
            distanceLabel:
              formatDistance(distanceKm),
          },
        ];
      } catch {
        // Abaikan barang dengan koordinat tidak valid.
        return [];
      }
    })
    .sort(
      (first, second) =>
        first.distanceKm - second.distanceKm ||
        second.created_at.localeCompare(
          first.created_at,
        ),
    );
}
