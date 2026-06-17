/**
 * TODO (candidate):
 *
 * This page shows the full detail for a single miniapp.
 *
 * 1. Data Loading
 *    - Read :id from route params.
 *    - Fetch via fetchMiniappById(id).
 *    - Handle loading, error (with retry), and not-found states.
 *
 * 2. Miniapp Launch Flow
 *    This is the core senior-level challenge. When the user clicks "Open Miniapp":
 *
 *    a) Check permissions
 *       - The miniapp has requiredPermissions[].
 *       - Call mockBoxoSdk.requestPermissions(requiredPermissions).
 *       - Some permissions may be denied (camera, contacts have 30% denial rate).
 *       - If critical permissions are denied, show an explanation and don't launch.
 *       - If optional permissions are denied, launch anyway but note the limitation.
 *
 *    b) Launch lifecycle
 *       - Transition through states: idle → launching → running (or → error).
 *       - Call mockBoxoSdk.reportLifecycle(id, state) at each transition.
 *       - Call mockBoxoSdk.sendEvent("open_miniapp", { miniappId, grantedPermissions }).
 *       - Show appropriate UI for each lifecycle state.
 *
 *    c) Disable conditions
 *       - Disable the button if status is "maintenance" or "coming_soon".
 *       - Disable while already launching (prevent double-tap).
 *       - Show WHY it's disabled (tooltip, subtitle, etc.).
 *
 * 3. Deeplink Handling
 *    - If the miniapp has a deepLink field, show it.
 *    - If the app receives a "deeplink" event from the SDK targeting this miniapp,
 *      auto-trigger the launch flow.
 *
 * 4. Host Lifecycle
 *    - If "host_pause" fires while a miniapp is running, transition to "suspended".
 *    - On "host_resume", transition back to "running".
 *    - Call reportLifecycle() for each transition.
 */

function MiniappDetailPage() {
  return (
    <div className="miniapp-detail-page">
      <h2>Miniapp Detail</h2>
      <p className="placeholder-text">
        Implement the miniapp detail and launch flow here.
      </p>
    </div>
  );
}

export default MiniappDetailPage;
