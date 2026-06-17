import { MiniappLaunchContext } from "../types/miniapp";

interface MiniappLauncherProps {
  context: MiniappLaunchContext | null;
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
function MiniappLauncher({ context }: MiniappLauncherProps) {
  if (!context || context.lifecycle === "idle") {
    return null;
  }

  return (
    <div className={`miniapp-launcher miniapp-launcher--${context.lifecycle}`}>
      <p>Lifecycle: {context.lifecycle}</p>
    </div>
  );
}

export default MiniappLauncher;
