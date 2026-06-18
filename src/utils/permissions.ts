import { MiniappPermission } from "../types/miniapp";

export interface PermissionMeta {
  label: string;
  description: string;
  critical: boolean;
}

export const PERMISSION_META: Record<MiniappPermission, PermissionMeta> = {
  location: {
    label: "Location",
    description: "Find nearby services and delivery addresses.",
    critical: true,
  },
  camera: {
    label: "Camera",
    description: "Scan codes or capture images for payments.",
    critical: false,
  },
  contacts: {
    label: "Contacts",
    description: "Invite friends or share with people you know.",
    critical: false,
  },
  notifications: {
    label: "Notifications",
    description: "Receive order updates and important alerts.",
    critical: false,
  },
  storage: {
    label: "Storage",
    description: "Save preferences and cache content offline.",
    critical: false,
  },
};

export interface PermissionResult {
  permission: MiniappPermission;
  granted: boolean;
}

export interface PermissionEvaluation {
  canLaunch: boolean;
  granted: MiniappPermission[];
  deniedCritical: MiniappPermission[];
  deniedOptional: MiniappPermission[];
}

export function evaluatePermissions(
  results: PermissionResult[],
): PermissionEvaluation {
  const granted = results.filter((r) => r.granted).map((r) => r.permission);
  const denied = results.filter((r) => !r.granted).map((r) => r.permission);
  const deniedCritical = denied.filter((p) => PERMISSION_META[p].critical);
  const deniedOptional = denied.filter((p) => !PERMISSION_META[p].critical);

  return {
    canLaunch: deniedCritical.length === 0,
    granted,
    deniedCritical,
    deniedOptional,
  };
}

export function formatPermissionList(permissions: MiniappPermission[]): string {
  return permissions.map((p) => PERMISSION_META[p].label).join(", ");
}

export function buildCriticalDenialMessage(
  denied: MiniappPermission[],
): string {
  return `${formatPermissionList(denied)} ${denied.length === 1 ? "is" : "are"} required to use this miniapp. Enable ${denied.length === 1 ? "it" : "them"} in your device settings and try again.`;
}

export function buildOptionalDenialMessage(
  denied: MiniappPermission[],
): string {
  return `Some features may be limited without ${formatPermissionList(denied).toLowerCase()}.`;
}
