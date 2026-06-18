import { Link, useParams } from "react-router-dom";
import LoadingState from "../components/LoadingState";
import ErrorState from "../components/ErrorState";
import EmptyState from "../components/EmptyState";
import StatusBadge from "../components/StatusBadge";
import PermissionDialog from "../components/PermissionDialog";
import MiniappLauncher from "../components/MiniappLauncher";
import { useMiniappDetail } from "../hooks/useMiniappDetail";
import { useMiniappLaunch } from "../hooks/useMiniappLaunch";
import { Miniapp } from "../types/miniapp";
import { PERMISSION_META } from "../utils/permissions";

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

function MiniappDetailContent({ miniapp }: { miniapp: Miniapp }) {
  const {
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
  } = useMiniappLaunch(miniapp);

  const isActiveSession =
    launchContext?.lifecycle === "launching" ||
    launchContext?.lifecycle === "running" ||
    launchContext?.lifecycle === "suspended";
  const showOpenButton = !isActiveSession;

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
            {miniapp.requiredPermissions.length > 0 ? (
              <ul className="miniapp-detail-page__permission-list">
                {miniapp.requiredPermissions.map((permission) => (
                  <li key={permission}>
                    <strong>{PERMISSION_META[permission].label}</strong>
                    {PERMISSION_META[permission].critical && " (required)"}
                    {" — "}
                    {PERMISSION_META[permission].description}
                  </li>
                ))}
              </ul>
            ) : (
              "None required"
            )}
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

      {activeDeeplink && (
        <div
          className="miniapp-detail-page__alert miniapp-detail-page__alert--deeplink"
          role="status"
        >
          <p className="miniapp-detail-page__deeplink-title">
            Host deeplink received
          </p>
          {activeDeeplink.path && (
            <p>
              Path: <code>{activeDeeplink.path}</code>
            </p>
          )}
          {activeDeeplink.params &&
            Object.keys(activeDeeplink.params).length > 0 && (
              <p>
                Params: <code>{JSON.stringify(activeDeeplink.params)}</code>
              </p>
            )}
        </div>
      )}

      {permissionBlock && (
        <div
          className="miniapp-detail-page__alert miniapp-detail-page__alert--error"
          role="alert"
        >
          <p>{permissionBlock}</p>
          <button
            type="button"
            className="miniapp-detail-page__alert-action"
            onClick={handleRetryPermissions}
          >
            Try again
          </button>
        </div>
      )}

      {permissionWarning && !isActiveSession && (
        <div
          className="miniapp-detail-page__alert miniapp-detail-page__alert--warning"
          role="status"
        >
          {permissionWarning}
        </div>
      )}

      {showOpenButton && (
        <div className="miniapp-detail-page__actions">
          <button
            type="button"
            className="miniapp-detail-page__open"
            onClick={handleOpenClick}
            disabled={openDisabled}
            aria-disabled={openDisabled}
            aria-describedby={
              openDisabledReason ? "open-disabled-reason" : undefined
            }
          >
            Open miniapp
          </button>
          {openDisabledReason && (
            <p
              id="open-disabled-reason"
              className="miniapp-detail-page__disabled-reason"
            >
              {openDisabledReason}
            </p>
          )}
        </div>
      )}

      <MiniappLauncher
        context={launchContext}
        limitationMessage={permissionWarning}
        onClose={handleCloseMiniapp}
        onRetry={handleRetryLaunch}
      />

      {showPermissionDialog && (
        <PermissionDialog
          permissions={miniapp.requiredPermissions}
          isSubmitting={isRequestingPermissions}
          onConfirm={handlePermissionConfirm}
          onCancel={handlePermissionCancel}
        />
      )}
    </div>
  );
}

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

  return <MiniappDetailContent miniapp={miniapp} />;
}

export default MiniappDetailPage;
