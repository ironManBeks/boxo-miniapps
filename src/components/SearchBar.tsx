interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

/**
 * TODO (candidate):
 * - The parent should debounce the onChange callback (not this component).
 * - Add a clear button when input is non-empty.
 * - Consider accessibility: proper label, aria attributes.
 */
function SearchBar({
  value,
  onChange,
  placeholder = "Search miniapps...",
}: SearchBarProps) {
  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}

export default SearchBar;
