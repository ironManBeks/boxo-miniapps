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
  const inputId = "miniapp-search";

  return (
    <div className="search-bar" role="search">
      <label htmlFor={inputId}>Search miniapps</label>
      <div className="search-bar__field">
        <input
          id={inputId}
          type="search"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-label="Search miniapps by name or description"
          autoComplete="off"
          enterKeyHint="search"
        />
      </div>
    </div>
  );
}

export default SearchBar;
