
import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import * as Location from "expo-location";

import type { Coordinates } from "../utils/distance";

export type LocationStatus =
  | "idle"
  | "loading"
  | "granted"
  | "denied"
  | "error";

export function useUserLocation() {
  const [coordinates, setCoordinates] =
    useState<Coordinates | null>(null);

  const [status, setStatus] =
    useState<LocationStatus>("idle");

  const [error, setError] =
    useState<string | null>(null);

  const [canAskAgain, setCanAskAgain] =
    useState(true);

  const requestId = useRef(0);
  const requesting = useRef(false);

  useEffect(() => {
    return () => {
      requestId.current += 1;
      requesting.current = false;
    };
  }, []);

  const requestLocation = useCallback(async () => {
    if (requesting.current) return;

    requesting.current = true;

    const currentRequest = ++requestId.current;

    const isCurrent = () =>
      currentRequest === requestId.current;

    setStatus("loading");
    setError(null);
    setCoordinates(null);

    try {
      let permission =
        await Location.getForegroundPermissionsAsync();

      if (
        !permission.granted &&
        permission.canAskAgain
      ) {
        permission =
          await Location.requestForegroundPermissionsAsync();
      }

      if (!isCurrent()) return;

      setCanAskAgain(permission.canAskAgain);

      if (!permission.granted) {
        setStatus("denied");

        setError(
          "Izin lokasi belum diberikan.",
        );

        return;
      }

      const servicesEnabled =
        await Location.hasServicesEnabledAsync();

      if (!isCurrent()) return;

      if (!servicesEnabled) {
        throw new Error(
          "Aktifkan layanan lokasi perangkat terlebih dahulu.",
        );
      }

      const position =
        await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

      if (!isCurrent()) return;

      setCoordinates({
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      });

      setStatus("granted");
    } catch (err) {
      if (!isCurrent()) return;

      setCoordinates(null);
      setStatus("error");

      setError(
        err instanceof Error
          ? err.message
          : "Gagal mengambil lokasi perangkat.",
      );
    } finally {
      if (isCurrent()) {
        requesting.current = false;
      }
    }
  }, []);

  const clearLocation = useCallback(() => {
    requestId.current += 1;
    requesting.current = false;

    setCoordinates(null);
    setStatus("idle");
    setError(null);
  }, []);

  return {
    coordinates,
    status,
    error,
    canAskAgain,
    requestLocation,
    clearLocation,
    isLoading: status === "loading",
  };
}
