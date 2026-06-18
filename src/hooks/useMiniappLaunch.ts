import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { mockBoxoSdk } from "../sdk/mockBoxoSdk";
import { useBoxoSdk } from "../context/BoxoSdkContext";
import {
  DeeplinkPayload,
  Miniapp,
  MiniappLaunchContext,
  MiniappPermission,
} from "../types/miniapp";
import {
  buildCriticalDenialMessage,
  buildOptionalDenialMessage,
  evaluatePermissions,
} from "../utils/permissions";

interface UseMiniappLaunchResult {
  launchContext: MiniappLaunchContext | null;
  activeDeeplink: DeeplinkPayload | null;
  showPermissionDialog: boolean;
  isRequestingPermissions: boolean;
  permissionBlock: string | null;
  permissionWarning: string | null;
  openDisabled: boolean;
  openDisabledReason: string | null;
  handleOpenClick: () => void;
  handlePermissionConfirm: () => void;
  handlePermissionCancel: () => void;
  handleRetryPermissions: () => void;
  handleCloseMiniapp: () => void;
  handleRetryLaunch: () => void;
}

export function useMiniappLaunch(miniapp: Miniapp): UseMiniappLaunchResult {
  const {
    isInitialized,
    launchContext: globalLaunchContext,
    setLaunchContext,
    pendingDeeplink,
    clearPendingDeeplink,
  } = useBoxoSdk();

  const [launchContext, setLocalLaunchContext] =
    useState<MiniappLaunchContext | null>(null);
  const [activeDeeplink, setActiveDeeplink] = useState<DeeplinkPayload | null>(
    null,
  );
  const [showPermissionDialog, setShowPermissionDialog] = useState(false);
  const [isRequestingPermissions, setIsRequestingPermissions] = useState(false);
  const [permissionBlock, setPermissionBlock] = useState<string | null>(null);
  const [permissionWarning, setPermissionWarning] = useState<string | null>(
    null,
  );
  const launchInFlightRef = useRef(false);
  const miniappIdRef = useRef(miniapp.id);
  const processedDeeplinkRef = useRef<string | null>(null);

  miniappIdRef.current = miniapp.id;

  useEffect(() => {
    if (globalLaunchContext?.miniappId === miniapp.id) {
      setLocalLaunchContext(globalLaunchContext);
    }
  }, [globalLaunchContext, miniapp.id]);

  useEffect(() => {
    return () => {
      setLaunchContext((prev) =>
        prev?.miniappId === miniappIdRef.current ? null : prev,
      );
    };
  }, [setLaunchContext]);

  const openDisabledReason = useMemo(() => {
    if (miniapp.status === "maintenance") {
      return "This miniapp is under maintenance.";
    }
    if (miniapp.status === "coming_soon") {
      return "This miniapp is coming soon.";
    }
    if (!isInitialized) {
      return "Host SDK is unavailable. Browse only mode is active.";
    }
    if (
      launchContext?.lifecycle === "launching" ||
      launchContext?.lifecycle === "running" ||
      launchContext?.lifecycle === "suspended"
    ) {
      return launchContext.lifecycle === "launching"
        ? "Launch in progress..."
        : null;
    }
    return null;
  }, [miniapp.status, isInitialized, launchContext?.lifecycle]);

  const openDisabled = openDisabledReason !== null;

  const updateLaunchContext = useCallback(
    (next: MiniappLaunchContext | null) => {
      setLocalLaunchContext(next);
      setLaunchContext(next);
    },
    [setLaunchContext],
  );

  const proceedToLaunch = useCallback(
    async (grantedPermissions: MiniappPermission[]) => {
      if (launchInFlightRef.current) return;
      launchInFlightRef.current = true;

      const launching: MiniappLaunchContext = {
        miniappId: miniapp.id,
        lifecycle: "launching",
        grantedPermissions,
        startedAt: Date.now(),
      };

      updateLaunchContext(launching);
      mockBoxoSdk.reportLifecycle(miniapp.id, "launching");

      try {
        await mockBoxoSdk.launchMiniapp(miniapp.id);

        const running: MiniappLaunchContext = {
          ...launching,
          lifecycle: "running",
        };

        updateLaunchContext(running);
        mockBoxoSdk.reportLifecycle(miniapp.id, "running");
        mockBoxoSdk.sendEvent("open_miniapp", {
          miniappId: miniapp.id,
          grantedPermissions,
          deeplink: activeDeeplink ?? undefined,
        });
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Failed to launch miniapp";
        updateLaunchContext({
          miniappId: miniapp.id,
          lifecycle: "error",
          grantedPermissions,
          startedAt: launching.startedAt,
          error: message,
        });
        mockBoxoSdk.reportLifecycle(miniapp.id, "error");
      } finally {
        launchInFlightRef.current = false;
      }
    },
    [miniapp.id, updateLaunchContext, activeDeeplink],
  );

  const triggerLaunch = useCallback(() => {
    if (miniapp.status !== "available" || !isInitialized) {
      return false;
    }

    if (
      launchInFlightRef.current ||
      launchContext?.lifecycle === "launching" ||
      launchContext?.lifecycle === "running" ||
      launchContext?.lifecycle === "suspended"
    ) {
      return false;
    }

    setPermissionBlock(null);
    setPermissionWarning(null);

    if (miniapp.requiredPermissions.length === 0) {
      void proceedToLaunch([]);
      return true;
    }

    setShowPermissionDialog(true);
    return true;
  }, [
    miniapp.status,
    miniapp.requiredPermissions,
    isInitialized,
    launchContext?.lifecycle,
    proceedToLaunch,
  ]);

  const handleOpenClick = useCallback(() => {
    if (openDisabled) return;
    triggerLaunch();
  }, [openDisabled, triggerLaunch]);

  useEffect(() => {
    if (!pendingDeeplink || pendingDeeplink.miniappId !== miniapp.id) {
      return;
    }

    const deeplinkKey = JSON.stringify(pendingDeeplink);
    if (processedDeeplinkRef.current === deeplinkKey) {
      return;
    }

    processedDeeplinkRef.current = deeplinkKey;
    setActiveDeeplink(pendingDeeplink);
    clearPendingDeeplink();

    if (miniapp.status !== "available") {
      setPermissionBlock(
        "Host deeplink received, but this miniapp is not available to launch.",
      );
      return;
    }

    if (!isInitialized) {
      setPermissionBlock("Host deeplink received, but the SDK is unavailable.");
      return;
    }

    triggerLaunch();
  }, [
    pendingDeeplink,
    miniapp.id,
    miniapp.status,
    isInitialized,
    clearPendingDeeplink,
    triggerLaunch,
  ]);

  const handlePermissionConfirm = useCallback(() => {
    if (launchInFlightRef.current || isRequestingPermissions) return;

    setIsRequestingPermissions(true);

    mockBoxoSdk
      .requestPermissions(miniapp.requiredPermissions)
      .then((results) => {
        const evaluation = evaluatePermissions(results);
        setShowPermissionDialog(false);

        if (!evaluation.canLaunch) {
          setPermissionBlock(
            buildCriticalDenialMessage(evaluation.deniedCritical),
          );
          return;
        }

        if (evaluation.deniedOptional.length > 0) {
          setPermissionWarning(
            buildOptionalDenialMessage(evaluation.deniedOptional),
          );
        }

        return proceedToLaunch(evaluation.granted);
      })
      .catch((err: unknown) => {
        setShowPermissionDialog(false);
        const message =
          err instanceof Error ? err.message : "Permission request failed";
        setPermissionBlock(message);
      })
      .finally(() => {
        setIsRequestingPermissions(false);
      });
  }, [isRequestingPermissions, miniapp.requiredPermissions, proceedToLaunch]);

  const handlePermissionCancel = useCallback(() => {
    if (isRequestingPermissions) return;
    setShowPermissionDialog(false);
  }, [isRequestingPermissions]);

  const handleRetryPermissions = useCallback(() => {
    setPermissionBlock(null);
    setShowPermissionDialog(true);
  }, []);

  const handleCloseMiniapp = useCallback(() => {
    updateLaunchContext(null);
    mockBoxoSdk.reportLifecycle(miniapp.id, "idle");
    setPermissionWarning(null);
    setPermissionBlock(null);
    setActiveDeeplink(null);
    processedDeeplinkRef.current = null;
  }, [miniapp.id, updateLaunchContext]);

  const handleRetryLaunch = useCallback(() => {
    updateLaunchContext(null);
    setPermissionBlock(null);
    triggerLaunch();
  }, [updateLaunchContext, triggerLaunch]);

  return {
    launchContext,
    activeDeeplink,
    showPermissionDialog,
    isRequestingPermissions,
    permissionBlock,
    permissionWarning,
    openDisabled,
    openDisabledReason,
    handleOpenClick,
    handlePermissionConfirm,
    handlePermissionCancel,
    handleRetryPermissions,
    handleCloseMiniapp,
    handleRetryLaunch,
  };
}
