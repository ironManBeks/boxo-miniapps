import { MiniappLaunchContext } from "../types/miniapp";

interface MiniappLauncherProps {
  context: MiniappLaunchContext | null;
  limitationMessage?: string | null;
  onClose?: () => void;
  onRetry?: () => void;
}

/**
 * TODO (candidate):
 *
 * This component visualizes the miniapp launch lifecycle.
 * Show different UI for each state:
 *
 * - "idle" → nothing (or the Open button)
 * - "launching" → loading spinner, "Launching..."
 * - "running" → success state, maybe a "Close" option
 * - "suspended" → dimmed state, "App paused by host"
 * - "error" → error message with retry option
 *
 * This is where you demonstrate state machine thinking.
 * Consider: can you go from "running" back to "launching"? What transitions are valid?
 */
function MiniappLauncher({
  context,
  limitationMessage,
  onClose,
  onRetry,
}: MiniappLauncherProps) {
  if (!context || context.lifecycle === "idle") {
    return null;
  }

  const messages: Record<
    Exclude<MiniappLaunchContext["lifecycle"], "idle">,
    string
  > = {
    launching: "Launching...",
    running: "Miniapp is running",
    suspended: "App paused by host",
    error: context.error ?? "Launch failed",
  };

  const showLimitation =
    limitationMessage &&
    (context.lifecycle === "running" || context.lifecycle === "suspended");

  return (
    <div
      className={`miniapp-launcher miniapp-launcher--${context.lifecycle}`}
      aria-live="polite"
    >
      {context.lifecycle === "launching" && (
        <span className="miniapp-launcher__spinner" aria-hidden="true" />
      )}

      <p className="miniapp-launcher__message">{messages[context.lifecycle]}</p>

      {context.lifecycle === "suspended" && (
        <p className="miniapp-launcher__hint">
          The host app went to the background. Your session is preserved.
        </p>
      )}

      {showLimitation && (
        <p className="miniapp-launcher__limitation" role="status">
          {limitationMessage}
        </p>
      )}

      {(context.lifecycle === "running" || context.lifecycle === "suspended") &&
        onClose && (
          <button
            type="button"
            className="miniapp-launcher__close"
            onClick={onClose}
          >
            Close miniapp
          </button>
        )}

      {context.lifecycle === "error" && onRetry && (
        <button
          type="button"
          className="miniapp-launcher__close"
          onClick={onRetry}
        >
          Try again
        </button>
      )}

      {context.lifecycle === "error" && onClose && (
        <button
          type="button"
          className="miniapp-launcher__close miniapp-launcher__close--secondary"
          onClick={onClose}
        >
          Dismiss
        </button>
      )}
    </div>
  );
}

export default MiniappLauncher;
