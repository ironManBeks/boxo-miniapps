import { MiniappStatus } from "../types/miniapp";

interface StatusBadgeProps {
  status: MiniappStatus;
}

function StatusBadge({ status }: StatusBadgeProps) {
  // TODO (candidate): Style the badge differently based on status.
  // - "available" -> green / positive
  // - "maintenance" -> orange / warning
  // - "coming_soon" -> gray / neutral

  const label: Record<MiniappStatus, string> = {
    available: "Available",
    maintenance: "Maintenance",
    coming_soon: "Coming Soon",
  };

  return (
    <span className={`status-badge status-badge--${status}`}>
      {label[status]}
    </span>
  );
}

export default StatusBadge;
