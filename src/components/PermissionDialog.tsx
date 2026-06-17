import { MiniappPermission } from "../types/miniapp";

interface PermissionDialogProps {
  permissions: MiniappPermission[];
  onGrant: (granted: MiniappPermission[]) => void;
  onDeny: () => void;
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
  onGrant,
  onDeny,
}: PermissionDialogProps) {
  return (
    <div className="permission-dialog">
      <h3>Permissions Required</h3>
      <ul>
        {permissions.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <button onClick={() => onGrant(permissions)}>Allow</button>
      <button onClick={onDeny}>Deny</button>
    </div>
  );
}

export default PermissionDialog;
