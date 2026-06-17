import { Miniapp } from "../types/miniapp";

interface MiniappCardProps {
  miniapp: Miniapp;
  onSelect?: (miniapp: Miniapp) => void;
}

/**
 * TODO (candidate):
 * - Make the card clickable (navigate to detail page).
 * - Display: icon, name, category, description, status badge, rating, required permissions count.
 * - Visually differentiate unavailable miniapps (maintenance/coming_soon).
 * - Consider hover/press states for mobile.
 * - Keep this component pure — no data fetching or SDK calls here.
 */
function MiniappCard({ miniapp, onSelect }: MiniappCardProps) {
  return (
    <div className="miniapp-card" onClick={() => onSelect?.(miniapp)}>
      <span className="miniapp-card__icon">{miniapp.iconUrl}</span>
      <span className="miniapp-card__name">{miniapp.name}</span>
    </div>
  );
}

export default MiniappCard;
