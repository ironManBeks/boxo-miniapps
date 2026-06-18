import { useCallback, useEffect, useRef, useState } from "react";
import { isAbortError } from "../api/abortable";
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

  const abortRef = useRef<AbortController | null>(null);
  const pageRef = useRef(1);
  const itemsRef = useRef<Miniapp[]>([]);

  pageRef.current = page;
  itemsRef.current = items;

  const loadPage = useCallback(
    async (pageToFetch: number, append: boolean) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setStatus(append ? "loading-more" : "loading");
      setError(null);

      try {
        const response = await fetchMiniapps({
          page: pageToFetch,
          search,
          category,
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        setItems((current) =>
          append ? [...current, ...response.items] : response.items,
        );
        setPage(response.page);
        setHasMore(response.hasMore);
        setTotal(response.total);
        setStatus("success");
      } catch (err: unknown) {
        if (isAbortError(err) || controller.signal.aborted) return;

        const message =
          err instanceof Error ? err.message : "Failed to load miniapps";
        setError(message);
        setStatus("error");
      }
    },
    [search, category],
  );

  useEffect(() => {
    abortRef.current?.abort();
    setItems([]);
    setPage(1);
    setHasMore(false);
    setTotal(0);
    loadPage(1, false);

    return () => {
      abortRef.current?.abort();
    };
  }, [loadPage]);

  const loadMore = useCallback(() => {
    if (!hasMore) return;
    loadPage(pageRef.current + 1, true);
  }, [hasMore, loadPage]);

  const retry = useCallback(() => {
    const append = itemsRef.current.length > 0;
    const pageToFetch = append ? pageRef.current + 1 : 1;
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
