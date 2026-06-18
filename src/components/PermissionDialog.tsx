import { useEffect, useRef } from "react";
import { MiniappPermission } from "../types/miniapp";
import { PERMISSION_META } from "../utils/permissions";

interface PermissionDialogProps {
  permissions: MiniappPermission[];
  isSubmitting?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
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
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isSubmitting) {
        onCancel();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    dialogRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSubmitting, onCancel]);

  return (
    <div
      className="permission-dialog"
      role="dialog"
      aria-modal="true"
      aria-labelledby="permission-dialog-title"
    >
      <div className="permission-dialog__panel" ref={dialogRef} tabIndex={-1}>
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
                  {meta.critical && (
                    <span className="permission-dialog__required">
                      Required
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
          >
            {isSubmitting ? "Requesting..." : "Allow & open"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default PermissionDialog;
