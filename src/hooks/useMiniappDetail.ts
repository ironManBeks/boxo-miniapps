import { useCallback, useEffect, useRef, useState } from "react";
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
  const requestIdRef = useRef(0);

  const loadMiniapp = useCallback(async (miniappId: string) => {
    const requestId = ++requestIdRef.current;
    setStatus("loading");
    setError(null);
    setMiniapp(null);

    try {
      const result = await fetchMiniappById(miniappId);

      if (requestId !== requestIdRef.current) return;

      if (!result) {
        setStatus("not-found");
        return;
      }

      setMiniapp(result);
      setStatus("success");
    } catch (err: unknown) {
      if (requestId !== requestIdRef.current) return;

      const message =
        err instanceof Error ? err.message : "Failed to load miniapp";
      setError(message);
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    if (!id) {
      setMiniapp(null);
      setStatus("not-found");
      setError(null);
      return;
    }

    loadMiniapp(id);

    return () => {
      requestIdRef.current += 1;
    };
  }, [id, loadMiniapp]);

  const retry = useCallback(() => {
    if (!id) return;
    requestIdRef.current += 1;
    loadMiniapp(id);
  }, [id, loadMiniapp]);

  return { miniapp, status, error, retry };
}
