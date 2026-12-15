
import {
  useCallback,
  useRef,
  useState,
} from "react";

import { useFocusEffect } from "expo-router";

import { itemService } from "../services/item.service";
import { useAuth } from "../providers/AuthProvider";
import { useStudentVerification } from "../providers/StudentVerificationProvider";

import type { Item } from "../types/item";

export type CatalogItem = Item & {
  imageUrl: string | null;
};

export function useItemCatalog() {
  const { user } = useAuth();
  const { isVerified } = useStudentVerification();

  const userId = user?.id;

  const [catalogState, setCatalogState] = useState<{ userId: string | undefined; items: CatalogItem[] }>({ userId: undefined, items: [] });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestId = useRef(0);

  const loadItems = useCallback(
    async (refresh = false) => {
      const currentRequest = ++requestId.current;

      if (!userId || !isVerified) {
        setCatalogState({ userId, items: [] });
        setError(null);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
        setCatalogState({ userId, items: [] });
      }

      setError(null);

      try {
        const data =
          await itemService.getAvailableItems();

        const catalog = await Promise.all(
          data.map(async (item): Promise<CatalogItem> => {
            let imageUrl: string | null = null;

            try {
              imageUrl =
                await itemService.getImageUrl(
                  item.image_path,
                );
            } catch {
              // Item tetap ditampilkan jika foto gagal dimuat.
            }

            return {
              ...item,
              imageUrl,
            };
          }),
        );

        if (currentRequest === requestId.current) {
          setCatalogState({ userId, items: catalog });
        }
      } catch (err) {
        if (currentRequest === requestId.current) {
          setError(
            err instanceof Error
              ? err.message
              : "Gagal memuat katalog barang.",
          );
        }
      } finally {
        if (currentRequest === requestId.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [userId, isVerified],
  );

  useFocusEffect(
    useCallback(() => {
      void loadItems();

      return () => {
        requestId.current += 1;
      };
    }, [loadItems]),
  );

  const refresh = useCallback(() => {
    return loadItems(true);
  }, [loadItems]);

  return {
    items: userId && isVerified && catalogState.userId === userId ? catalogState.items : [],
    loading,
    refreshing,
    error,
    refresh,
  };
}
