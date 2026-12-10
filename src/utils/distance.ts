
export type Coordinates = {
  latitude: number;
  longitude: number;
};

const EARTH_RADIUS_KM = 6371;

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

function isValidCoordinates(
  coordinates: Coordinates,
): boolean {
  return (
    Number.isFinite(coordinates.latitude) &&
    Number.isFinite(coordinates.longitude) &&
    coordinates.latitude >= -90 &&
    coordinates.latitude <= 90 &&
    coordinates.longitude >= -180 &&
    coordinates.longitude <= 180
  );
}

export function calculateDistance(
  origin: Coordinates,
  destination: Coordinates,
): number {
  if (
    !isValidCoordinates(origin) ||
    !isValidCoordinates(destination)
  ) {
    throw new Error("Koordinat lokasi tidak valid.");
  }

  const latitude1 = toRadians(origin.latitude);
  const latitude2 = toRadians(destination.latitude);

  const deltaLatitude = toRadians(
    destination.latitude - origin.latitude,
  );

  const deltaLongitude = toRadians(
    destination.longitude - origin.longitude,
  );

  const a =
    Math.sin(deltaLatitude / 2) ** 2 +
    Math.cos(latitude1) *
      Math.cos(latitude2) *
      Math.sin(deltaLongitude / 2) ** 2;

  const safeA = Math.min(1, Math.max(0, a));

  const c = 2 * Math.atan2(
    Math.sqrt(safeA),
    Math.sqrt(1 - safeA),
  );

  return EARTH_RADIUS_KM * c;
}

export function formatDistance(
  distanceKm: number,
): string {
  if (
    !Number.isFinite(distanceKm) ||
    distanceKm < 0
  ) {
    return "Jarak tidak diketahui";
  }

  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  }

  return `${distanceKm
    .toFixed(1)
    .replace(".", ",")} km`;
}
