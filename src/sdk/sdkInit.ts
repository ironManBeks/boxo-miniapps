import { SdkConfig } from "../types/miniapp";
import { mockBoxoSdk } from "./mockBoxoSdk";

const MAX_RETRIES = 3;
const RETRY_DELAY_MS = 500;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function initWithRetry(): Promise<SdkConfig> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      return await mockBoxoSdk.init();
    } catch (error) {
      lastError = error;
      if (attempt < MAX_RETRIES) {
        await sleep(RETRY_DELAY_MS * attempt);
      }
    }
  }

  throw lastError;
}

let sdkInitPromise: Promise<SdkConfig> | null = null;

/**
 * Returns a shared init promise so StrictMode double-mount only triggers one init.
 * Kept at module scope (not in React state) because init is a side effect that
 * must survive component mount/unmount cycles in development.
 */
export function getSdkInitPromise(): Promise<SdkConfig> {
  if (!sdkInitPromise) {
    sdkInitPromise = initWithRetry();
  }
  return sdkInitPromise;
}

/** Clears the cached init promise so a manual retry can run again. */
export function resetSdkInit(): void {
  sdkInitPromise = null;
}
