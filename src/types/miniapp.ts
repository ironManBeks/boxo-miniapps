export type MiniappCategory =
  | "food"
  | "shopping"
  | "travel"
  | "game"
  | "finance"
  | "lifestyle";

export type MiniappStatus = "available" | "maintenance" | "coming_soon";

export type MiniappPermission =
  | "location"
  | "camera"
  | "notifications"
  | "contacts"
  | "storage";

export type MiniappLifecycle =
  | "idle"
  | "launching"
  | "running"
  | "suspended"
  | "error";

export interface Miniapp {
  id: string;
  name: string;
  category: MiniappCategory;
  description: string;
  longDescription: string;
  iconUrl: string;
  status: MiniappStatus;
  rating: number;
  requiredPermissions: MiniappPermission[];
  version: string;
  deepLink?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

export interface MiniappLaunchContext {
  miniappId: string;
  lifecycle: MiniappLifecycle;
  grantedPermissions: MiniappPermission[];
  startedAt: number | null;
  error?: string;
}

export interface DeeplinkPayload {
  miniappId: string;
  path?: string;
  params?: Record<string, string>;
}

export interface SdkConfig {
  userId: string;
  language: string;
  theme: "light" | "dark";
  hostAppVersion: string;
  capabilities: string[];
}
