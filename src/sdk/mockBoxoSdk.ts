import {
  SdkConfig,
  MiniappPermission,
  MiniappLifecycle,
  DeeplinkPayload,
} from "../types/miniapp";

type ThemeValue = "light" | "dark";

type HostEvent =
  | "theme_change"
  | "language_change"
  | "deeplink"
  | "miniapp_lifecycle"
  | "host_pause"
  | "host_resume";

interface PermissionResult {
  permission: MiniappPermission;
  granted: boolean;
}

/**
 * Mock Boxo Host SDK
 *
 * Simulates the bridge between a miniapp webview and the native host app.
 * In production, the host injects this SDK and communication happens over
 * a native bridge (postMessage / JSBridge).
 *
 * This mock intentionally includes some rough edges:
 * - init() can randomly fail (~10% of the time) to test error recovery
 * - requestPermissions() simulates user denial for certain permissions
 * - Events can arrive before subscriptions are set up (queue behavior)
 */

let initialized = false;
let eventQueue: Array<{ event: HostEvent; payload: unknown }> = [];
const subscribers = new Map<HostEvent, Set<(payload: unknown) => void>>();

export const mockBoxoSdk = {
  /**
   * Initialize the SDK. Must be called before other methods.
   * Returns host app context on success.
   * Throws on failure (~10% chance to simulate real-world init failures).
   */
  init(): Promise<SdkConfig> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (Math.random() < 0.1) {
          reject(new Error("SDK_INIT_TIMEOUT: Host app did not respond"));
          return;
        }

        initialized = true;

        // Flush any queued events
        for (const queued of eventQueue) {
          const subs = subscribers.get(queued.event);
          if (subs) {
            subs.forEach((cb) => cb(queued.payload));
          }
        }
        eventQueue = [];

        resolve({
          userId: "user_abc123",
          language: "en",
          theme: "light",
          hostAppVersion: "5.2.0",
          capabilities: ["payments", "camera", "location", "biometrics"],
        });
      }, 400);
    });
  },

  /**
   * Check if SDK has been initialized.
   */
  isInitialized(): boolean {
    return initialized;
  },

  /**
   * Send an analytics/action event to the host app.
   * Throws if SDK is not initialized.
   */
  sendEvent(eventName: string, payload?: unknown): void {
    if (!initialized) {
      console.warn(
        `[BoxoSDK] sendEvent("${eventName}") called before init. Event dropped.`,
      );
      return;
    }
    console.log(`[BoxoSDK] → ${eventName}`, payload ?? "");
  },

  /**
   * Request permissions from the host app (simulates native permission dialog).
   * Some permissions have a chance of being denied.
   */
  requestPermissions(
    permissions: MiniappPermission[],
  ): Promise<PermissionResult[]> {
    if (!initialized) {
      return Promise.reject(
        new Error("SDK_NOT_INITIALIZED: Call init() first"),
      );
    }

    return new Promise((resolve) => {
      setTimeout(() => {
        const results: PermissionResult[] = permissions.map((p) => ({
          permission: p,
          // Camera and contacts have 30% denial rate
          granted:
            p === "camera" || p === "contacts" ? Math.random() > 0.3 : true,
        }));
        resolve(results);
      }, 800);
    });
  },

  /**
   * Subscribe to host app events.
   * Returns an unsubscribe function.
   *
   * Events this mock will fire:
   * - "theme_change" after 5s: { theme: "dark" }
   * - "deeplink" after 8s (if any miniapp has a deepLink): DeeplinkPayload
   * - "host_pause" after 15s (simulates host app going to background)
   * - "host_resume" 3s after pause
   */
  subscribe(
    event: HostEvent,
    callback: (payload: unknown) => void,
  ): () => void {
    if (!subscribers.has(event)) {
      subscribers.set(event, new Set());
    }
    subscribers.get(event)!.add(callback);

    const timers: ReturnType<typeof setTimeout>[] = [];

    if (event === "theme_change") {
      timers.push(
        setTimeout(() => {
          callback({ theme: "dark" as ThemeValue });
        }, 5000),
      );
    }

    if (event === "deeplink") {
      timers.push(
        setTimeout(() => {
          const payload: DeeplinkPayload = {
            miniappId: "coffeeclub",
            path: "/nearby",
            params: { promo: "welcome10" },
          };
          callback(payload);
        }, 8000),
      );
    }

    if (event === "host_pause") {
      timers.push(
        setTimeout(() => {
          callback({ reason: "user_switched_app" });
        }, 15000),
      );
    }

    if (event === "host_resume") {
      timers.push(
        setTimeout(() => {
          callback({ backgroundDuration: 3000 });
        }, 18000),
      );
    }

    return () => {
      subscribers.get(event)?.delete(callback);
      timers.forEach(clearTimeout);
    };
  },

  /**
   * Simulate opening a miniapp in the host webview.
   * Throws on failure (~10% chance) to test launch error recovery.
   */
  launchMiniapp(miniappId: string): Promise<void> {
    if (!initialized) {
      return Promise.reject(
        new Error("SDK_NOT_INITIALIZED: Call init() first"),
      );
    }

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (Math.random() < 0.1) {
          reject(
            new Error("LAUNCH_FAILED: Host could not open miniapp"),
          );
          return;
        }

        console.log(`[BoxoSDK] Launched miniapp: ${miniappId}`);
        resolve();
      }, 600);
    });
  },

  /**
   * Notify the host that a miniapp's lifecycle state changed.
   */
  reportLifecycle(miniappId: string, state: MiniappLifecycle): void {
    if (!initialized) return;
    console.log(`[BoxoSDK] Lifecycle: ${miniappId} → ${state}`);
  },

  /**
   * Reset SDK state (useful for testing).
   */
  __reset(): void {
    initialized = false;
    eventQueue = [];
    subscribers.clear();
  },
};
