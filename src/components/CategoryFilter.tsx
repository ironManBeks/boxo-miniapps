import { MiniappCategory } from "../types/miniapp";

interface CategoryFilterProps {
  categories: Array<{ category: MiniappCategory; count: number }>;
  selected: MiniappCategory | null;
  onChange: (category: MiniappCategory | null) => void;
}

/**
 * TODO (candidate):
 * - Render a horizontally scrollable row of filter chips.
 * - Include an "All" chip that sets selected to null.
 * - Show the count beside each category label.
 * - Highlight the active chip.
 * - Handle the loading state (categories may not be available yet).
 */
function CategoryFilter({
  categories,
  selected,
  onChange,
}: CategoryFilterProps) {
  return (
    <div className="category-filter">
      <button
        className={selected === null ? "active" : ""}
        onClick={() => onChange(null)}
      >
        All
      </button>
      {categories.map((cat) => (
        <button
          key={cat.category}
          className={selected === cat.category ? "active" : ""}
          onClick={() => onChange(cat.category)}
        >
          {cat.category} ({cat.count})
        </button>
      ))}
    </div>
  );
}

export default CategoryFilter;
