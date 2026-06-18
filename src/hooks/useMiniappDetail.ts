import { useCallback, useEffect, useRef, useState } from "react";
import { isAbortError } from "../api/abortable";
import { fetchMiniappById } from "../api/miniappApi";
import { Miniapp } from "../types/miniapp";

type DetailStatus = "loading" | "success" | "error" | "not-found";

interface UseMiniappDetailResult {
  miniapp: Miniapp | null;
  status: DetailStatus;
  error: string | null;
  retry: () => void;
}

export function useMiniappDetail(
  id: string | undefined,
): UseMiniappDetailResult {
  const [miniapp, setMiniapp] = useState<Miniapp | null>(null);
  const [status, setStatus] = useState<DetailStatus>("loading");
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const loadMiniapp = useCallback(async (miniappId: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setStatus("loading");
    setError(null);
    setMiniapp(null);

    try {
      const result = await fetchMiniappById(miniappId, controller.signal);

      if (controller.signal.aborted) return;

      if (!result) {
        setStatus("not-found");
        return;
      }

      setMiniapp(result);
      setStatus("success");
    } catch (err: unknown) {
      if (isAbortError(err) || controller.signal.aborted) return;

      const message =
        err instanceof Error ? err.message : "Failed to load miniapp";
      setError(message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    if (!id) {
      abortRef.current?.abort();
      setMiniapp(null);
      setStatus("not-found");
      setError(null);
      return;
    }

    loadMiniapp(id);

    return () => {
      abortRef.current?.abort();
    };
  }, [id, loadMiniapp]);

  const retry = useCallback(() => {
    if (!id) return;
    loadMiniapp(id);
  }, [id, loadMiniapp]);

  return { miniapp, status, error, retry };
}
