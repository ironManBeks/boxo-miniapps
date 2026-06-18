import { Link, useParams } from "react-router-dom";
import LoadingState from "../components/LoadingState";
import ErrorState from "../components/ErrorState";
import EmptyState from "../components/EmptyState";
import StatusBadge from "../components/StatusBadge";
import { useMiniappDetail } from "../hooks/useMiniappDetail";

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
  const { id } = useParams<{ id: string }>();
  const { miniapp, status, error, retry } = useMiniappDetail(id);

  if (status === "loading") {
    return (
      <div className="miniapp-detail-page">
        <Link to="/" className="miniapp-detail-page__back">
          ← Back to catalog
        </Link>
        <LoadingState message="Loading miniapp..." />
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="miniapp-detail-page">
        <Link to="/" className="miniapp-detail-page__back">
          ← Back to catalog
        </Link>
        <ErrorState message={error ?? undefined} onRetry={retry} />
      </div>
    );
  }

  if (status === "not-found" || !miniapp) {
    return (
      <div className="miniapp-detail-page">
        <Link to="/" className="miniapp-detail-page__back">
          ← Back to catalog
        </Link>
        <EmptyState
          message={
            id ? `No miniapp found with id "${id}".` : "Invalid miniapp link."
          }
        />
      </div>
    );
  }

  return (
    <div className="miniapp-detail-page">
      <Link to="/" className="miniapp-detail-page__back">
        ← Back to catalog
      </Link>

      <header className="miniapp-detail-page__header">
        <span className="miniapp-detail-page__icon" aria-hidden="true">
          {miniapp.iconUrl}
        </span>
        <div>
          <h2>{miniapp.name}</h2>
          <div className="miniapp-detail-page__meta">
            <StatusBadge status={miniapp.status} />
            <span className="miniapp-detail-page__category">
              {miniapp.category}
            </span>
            <span className="miniapp-detail-page__rating">
              ★ {miniapp.rating.toFixed(1)}
            </span>
          </div>
        </div>
      </header>

      <p className="miniapp-detail-page__description">
        {miniapp.longDescription}
      </p>

      <dl className="miniapp-detail-page__details">
        <div>
          <dt>Version</dt>
          <dd>{miniapp.version}</dd>
        </div>
        <div>
          <dt>Permissions</dt>
          <dd>
            {miniapp.requiredPermissions.length > 0
              ? miniapp.requiredPermissions.join(", ")
              : "None required"}
          </dd>
        </div>
        {miniapp.deepLink && (
          <div>
            <dt>Deep link</dt>
            <dd className="miniapp-detail-page__deeplink">
              {miniapp.deepLink}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}

export default MiniappDetailPage;
