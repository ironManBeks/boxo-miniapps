/**
 * Global SDK state: React Context + useBoxoSdk() hook.
 *
 * Why Context (not prop drilling):
 * - SDK config, theme, and launch lifecycle are needed across routes
 *   (list page, detail page, launcher) without threading props through every layer.
 *
 * Why a custom hook:
 * - Hides context plumbing and enforces that consumers live inside BoxoSdkProvider.
 *
 * StrictMode:
 * - Init is deduplicated via a module-level promise in sdkInit.ts so double-mount
 *   in dev does not call mockBoxoSdk.init() twice.
 * - Effect cleanups use a cancelled flag so the first StrictMode pass does not
 *   apply stale state after unmount.
 */
import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import { useNavigate } from "react-router-dom";
import {
  DeeplinkPayload,
  MiniappLaunchContext,
  SdkConfig,
} from "../types/miniapp";
import { getSdkInitPromise, resetSdkInit } from "../sdk/sdkInit";
import { mockBoxoSdk } from "../sdk/mockBoxoSdk";

export type SdkStatus = "initializing" | "ready" | "degraded";

interface BoxoSdkContextValue {
  status: SdkStatus;
  config: SdkConfig | null;
  error: string | null;
  isInitialized: boolean;
  theme: "light" | "dark";
  launchContext: MiniappLaunchContext | null;
  setLaunchContext: Dispatch<SetStateAction<MiniappLaunchContext | null>>;
  pendingDeeplink: DeeplinkPayload | null;
  clearPendingDeeplink: () => void;
  retryInit: () => void;
}

const BoxoSdkContext = createContext<BoxoSdkContextValue | null>(null);

function isThemeValue(value: unknown): value is "light" | "dark" {
  return value === "light" || value === "dark";
}

function isDeeplinkPayload(value: unknown): value is DeeplinkPayload {
  return (
    typeof value === "object" &&
    value !== null &&
    "miniappId" in value &&
    typeof (value as DeeplinkPayload).miniappId === "string"
  );
}

export function BoxoSdkProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [status, setStatus] = useState<SdkStatus>("initializing");
  const [config, setConfig] = useState<SdkConfig | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [launchContext, setLaunchContext] =
    useState<MiniappLaunchContext | null>(null);
  const [pendingDeeplink, setPendingDeeplink] =
    useState<DeeplinkPayload | null>(null);
  const launchContextRef = useRef(launchContext);

  launchContextRef.current = launchContext;

  const applyInitSuccess = useCallback((sdkConfig: SdkConfig) => {
    setConfig(sdkConfig);
    setTheme(sdkConfig.theme);
    setStatus("ready");
    setError(null);
  }, []);

  const applyInitFailure = useCallback((err: unknown) => {
    const message =
      err instanceof Error ? err.message : "SDK initialization failed";
    setConfig(null);
    setStatus("degraded");
    setError(message);
  }, []);

  useEffect(() => {
    let cancelled = false;

    getSdkInitPromise()
      .then((sdkConfig) => {
        if (!cancelled) applyInitSuccess(sdkConfig);
      })
      .catch((err: unknown) => {
        if (!cancelled) applyInitFailure(err);
      });

    return () => {
      cancelled = true;
    };
  }, [applyInitSuccess, applyInitFailure]);

  const retryInit = useCallback(() => {
    resetSdkInit();
    setStatus("initializing");
    setError(null);

    getSdkInitPromise().then(applyInitSuccess).catch(applyInitFailure);
  }, [applyInitSuccess, applyInitFailure]);

  const clearPendingDeeplink = useCallback(() => {
    setPendingDeeplink(null);
  }, []);

  const isInitialized = status === "ready";

  useEffect(() => {
    if (!isInitialized) return;

    const unsubscribeTheme = mockBoxoSdk.subscribe(
      "theme_change",
      (payload) => {
        if (!isThemeValue((payload as { theme?: unknown })?.theme)) return;

        const nextTheme = (payload as { theme: "light" | "dark" }).theme;
        setTheme(nextTheme);
        setConfig((current) =>
          current ? { ...current, theme: nextTheme } : current,
        );
      },
    );

    const unsubscribeDeeplink = mockBoxoSdk.subscribe("deeplink", (payload) => {
      if (!isDeeplinkPayload(payload)) return;

      setPendingDeeplink(payload);
      navigate(`/miniapps/${payload.miniappId}`);
    });

    const unsubscribePause = mockBoxoSdk.subscribe("host_pause", () => {
      const current = launchContextRef.current;
      if (!current || current.lifecycle !== "running") return;

      mockBoxoSdk.reportLifecycle(current.miniappId, "suspended");
      setLaunchContext({ ...current, lifecycle: "suspended" });
    });

    const unsubscribeResume = mockBoxoSdk.subscribe("host_resume", () => {
      const current = launchContextRef.current;
      if (!current || current.lifecycle !== "suspended") return;

      mockBoxoSdk.reportLifecycle(current.miniappId, "running");
      setLaunchContext({ ...current, lifecycle: "running" });
    });

    return () => {
      unsubscribeTheme();
      unsubscribeDeeplink();
      unsubscribePause();
      unsubscribeResume();
    };
  }, [isInitialized, navigate]);

  const value = useMemo<BoxoSdkContextValue>(
    () => ({
      status,
      config,
      error,
      isInitialized,
      theme,
      launchContext,
      setLaunchContext,
      pendingDeeplink,
      clearPendingDeeplink,
      retryInit,
    }),
    [
      status,
      config,
      error,
      isInitialized,
      theme,
      launchContext,
      pendingDeeplink,
      clearPendingDeeplink,
      retryInit,
    ],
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
