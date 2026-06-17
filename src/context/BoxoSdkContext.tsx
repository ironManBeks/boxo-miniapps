import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { SdkConfig } from "../types/miniapp";
import { getSdkInitPromise } from "../sdk/sdkInit";

export type SdkStatus = "initializing" | "ready" | "degraded";

interface BoxoSdkContextValue {
  status: SdkStatus;
  config: SdkConfig | null;
  error: string | null;
  isInitialized: boolean;
}

const BoxoSdkContext = createContext<BoxoSdkContextValue | null>(null);

export function BoxoSdkProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<SdkStatus>("initializing");
  const [config, setConfig] = useState<SdkConfig | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    getSdkInitPromise()
      .then((sdkConfig) => {
        if (cancelled) return;
        setConfig(sdkConfig);
        setStatus("ready");
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message =
          err instanceof Error ? err.message : "SDK initialization failed";
        setConfig(null);
        setStatus("degraded");
        setError(message);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo<BoxoSdkContextValue>(
    () => ({
      status,
      config,
      error,
      isInitialized: status === "ready",
    }),
    [status, config, error]
  );

  return (
    <BoxoSdkContext.Provider value={value}>{children}</BoxoSdkContext.Provider>
  );
}

export function useBoxoSdk(): BoxoSdkContextValue {
  const context = useContext(BoxoSdkContext);
  if (!context) {
    throw new Error("useBoxoSdk must be used within BoxoSdkProvider");
  }
  return context;
}
