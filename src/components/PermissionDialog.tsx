import { useEffect, useRef } from "react";
import { MiniappPermission } from "../types/miniapp";
import { PERMISSION_META } from "../utils/permissions";

interface PermissionDialogProps {
  permissions: MiniappPermission[];
  isSubmitting?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
}

/**
 * TODO (candidate):
 *
 * This dialog appears before launching a miniapp that requires permissions.
 * Design decisions to make:
 *
 * - Show which permissions are needed and why (map permission → description).
 * - Allow partial grant? Or all-or-nothing?
 * - After calling mockBoxoSdk.requestPermissions(), some may be denied.
 *   Handle this result and communicate it to the user.
 * - Consider: what does the user see if they denied a critical permission?
 * - This should be a modal/dialog — handle focus trap and escape key.
 */
function PermissionDialog({
  permissions,
  isSubmitting = false,
  onConfirm,
  onCancel,
}: PermissionDialogProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    panel.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        onCancel();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = getFocusableElements(panel);
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [isSubmitting, onCancel]);

  const handleBackdropClick = () => {
    if (!isSubmitting) {
      onCancel();
    }
  };

  return (
    <div
      className="permission-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="permission-dialog-title"
      aria-describedby="permission-dialog-policy"
      onClick={handleBackdropClick}
    >
      <div
        className="permission-dialog__panel"
        ref={panelRef}
        tabIndex={-1}
        onClick={(event) => event.stopPropagation()}
      >
        <h3 id="permission-dialog-title">Permissions required</h3>
        <p className="permission-dialog__intro">
          {permissions.length === 1
            ? "This miniapp needs the following permission:"
            : "This miniapp needs the following permissions:"}
        </p>
        <ul className="permission-dialog__list">
          {permissions.map((permission) => {
            const meta = PERMISSION_META[permission];
            return (
              <li key={permission} className="permission-dialog__item">
                <span className="permission-dialog__item-label">
                  {meta.label}
                  {meta.critical ? (
                    <span className="permission-dialog__required">
                      Required
                    </span>
                  ) : (
                    <span className="permission-dialog__optional">
                      Optional
                    </span>
                  )}
                </span>
                <span className="permission-dialog__item-description">
                  {meta.description}
                </span>
              </li>
            );
          })}
        </ul>
        <p id="permission-dialog-policy" className="permission-dialog__policy">
          All listed permissions are requested together. Required permissions
          must be granted to open the miniapp; optional ones can be denied with
          limited features.
        </p>
        <div className="permission-dialog__actions">
          <button
            type="button"
            className="permission-dialog__button permission-dialog__button--secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Not now
          </button>
          <button
            type="button"
            className="permission-dialog__button permission-dialog__button--primary"
            onClick={onConfirm}
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting ? "Requesting..." : "Allow & open"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PermissionDialog;
