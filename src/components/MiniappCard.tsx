import { memo } from "react";
import { Link } from "react-router-dom";
import { Miniapp } from "../types/miniapp";
import StatusBadge from "./StatusBadge";

interface MiniappCardProps {
  miniapp: Miniapp;
}

/**
 * TODO (candidate):
 * - Make the card clickable (navigate to detail page).
 * - Display: icon, name, category, description, status badge, rating, required permissions count.
 * - Visually differentiate unavailable miniapps (maintenance/coming_soon).
 * - Consider hover/press states for mobile.
 * - Keep this component pure — no data fetching or SDK calls here.
 */
function MiniappCard({ miniapp }: MiniappCardProps) {
  const isUnavailable = miniapp.status !== "available";
  const permissionCount = miniapp.requiredPermissions.length;
  const permissionLabel =
    permissionCount === 0
      ? "No permissions required"
      : `${permissionCount} permission${permissionCount === 1 ? "" : "s"} required`;

  return (
    <Link
      to={`/miniapps/${miniapp.id}`}
      className={`miniapp-card${isUnavailable ? " miniapp-card--unavailable" : ""}`}
    >
      <span className="miniapp-card__icon" aria-hidden="true">
        {miniapp.iconUrl}
      </span>

      <div className="miniapp-card__body">
        <div className="miniapp-card__header">
          <h3 className="miniapp-card__name">{miniapp.name}</h3>
          <StatusBadge status={miniapp.status} />
        </div>

        <p className="miniapp-card__meta">
          <span className="miniapp-card__category">{miniapp.category}</span>
          <span className="miniapp-card__rating" aria-label={`Rating ${miniapp.rating} out of 5`}>
            ★ {miniapp.rating.toFixed(1)}
          </span>
        </p>

        <p className="miniapp-card__description">{miniapp.description}</p>

        <p className="miniapp-card__permissions">{permissionLabel}</p>
      </div>
    </Link>
  );
}

export default memo(MiniappCard);
