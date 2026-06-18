import { useCallback, useEffect, useRef, useState } from "react";
import { fetchMiniapps } from "../api/miniappApi";
import { Miniapp, MiniappCategory } from "../types/miniapp";

type FetchStatus = "loading" | "loading-more" | "success" | "error";

interface UsePaginatedMiniappsOptions {
  search?: string;
  category?: MiniappCategory | null;
}

interface UsePaginatedMiniappsResult {
  items: Miniapp[];
  total: number;
  hasMore: boolean;
  status: FetchStatus;
  error: string | null;
  loadMore: () => void;
  retry: () => void;
}

export function usePaginatedMiniapps(
  options: UsePaginatedMiniappsOptions = {},
): UsePaginatedMiniappsResult {
  const { search = "", category = null } = options;

  const [items, setItems] = useState<Miniapp[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [status, setStatus] = useState<FetchStatus>("loading");
  const [error, setError] = useState<string | null>(null);

  const requestIdRef = useRef(0);
  const inFlightRef = useRef(false);
  const pageRef = useRef(1);
  const itemsRef = useRef<Miniapp[]>([]);

  pageRef.current = page;
  itemsRef.current = items;

  const loadPage = useCallback(
    async (pageToFetch: number, append: boolean) => {
      if (inFlightRef.current) return;

      const requestId = ++requestIdRef.current;
      inFlightRef.current = true;
      setStatus(append ? "loading-more" : "loading");
      setError(null);

      try {
        const response = await fetchMiniapps({
          page: pageToFetch,
          search,
          category,
        });

        if (requestId !== requestIdRef.current) return;

        setItems((current) =>
          append ? [...current, ...response.items] : response.items,
        );
        setPage(response.page);
        setHasMore(response.hasMore);
        setTotal(response.total);
        setStatus("success");
      } catch (err: unknown) {
        if (requestId !== requestIdRef.current) return;

        const message =
          err instanceof Error ? err.message : "Failed to load miniapps";
        setError(message);
        setStatus("error");
      } finally {
        if (requestId === requestIdRef.current) {
          inFlightRef.current = false;
        }
      }
    },
    [search, category],
  );

  useEffect(() => {
    requestIdRef.current += 1;
    inFlightRef.current = false;
    setItems([]);
    setPage(1);
    setHasMore(false);
    setTotal(0);
    loadPage(1, false);

    return () => {
      requestIdRef.current += 1;
    };
  }, [loadPage]);

  const loadMore = useCallback(() => {
    if (!hasMore || inFlightRef.current || status === "loading") return;
    loadPage(pageRef.current + 1, true);
  }, [hasMore, status, loadPage]);

  const retry = useCallback(() => {
    const append = itemsRef.current.length > 0;
    const pageToFetch = append ? pageRef.current + 1 : 1;
    requestIdRef.current += 1;
    inFlightRef.current = false;
    loadPage(pageToFetch, append);
  }, [loadPage]);

  return {
    items,
    total,
    hasMore,
    status,
    error,
    loadMore,
    retry,
  };
}
