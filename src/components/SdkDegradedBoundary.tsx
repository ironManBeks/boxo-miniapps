import type { ReactNode } from "react";
import { useBoxoSdk } from "../context/BoxoSdkContext";

interface SdkDegradedBoundaryProps {
  children: ReactNode;
}

/**
 * Keeps the app usable when SDK init fails. This is not a React error boundary
 * (async init failures don't throw during render); it isolates SDK degradation
 * so catalog routes still render without permissions, lifecycle, or deeplinks.
 */
function SdkDegradedBoundary({ children }: SdkDegradedBoundaryProps) {
  const { status, error, retryInit } = useBoxoSdk();

  return (
    <>
      {status === "degraded" && (
        <div className="sdk-banner sdk-banner--warning" role="status">
          <p className="sdk-banner__message">
            Running without host SDK features. You can still browse miniapps, but
            permissions, lifecycle events, and deeplinks are unavailable.
          </p>
          {error && <p className="sdk-banner__detail">{error}</p>}
          <button
            type="button"
            className="sdk-banner__retry"
            onClick={retryInit}
          >
            Retry SDK connection
          </button>
        </div>
      )}
      {children}
    </>
  );
}

export default SdkDegradedBoundary;
