import { useState } from "react";
import { Link } from "react-router-dom";
import MiniappCard from "../components/MiniappCard";
import SearchBar from "../components/SearchBar";
import CategoryFilter from "../components/CategoryFilter";
import LoadingState from "../components/LoadingState";
import ErrorState from "../components/ErrorState";
import EmptyState from "../components/EmptyState";
import { useCategories } from "../hooks/useCategories";
import { useDebouncedValue } from "../hooks/useDebouncedValue";
import { usePaginatedMiniapps } from "../hooks/usePaginatedMiniapps";
import { MiniappCategory } from "../types/miniapp";

/**
 * TODO (candidate):
 *
 * This page is the main catalog view. Requirements:
 *
 * 1. Data Fetching & Pagination
 *    - Use fetchMiniapps() with pagination support.
 *    - Implement infinite scroll OR a "Load More" button.
 *    - The API returns { items, total, page, hasMore }.
 *    - Handle concurrent requests properly (don't duplicate items on fast scrolling).
 *
 * 2. Search
 *    - Debounce the search input (don't fire on every keystroke).
 *    - Search should reset pagination to page 1.
 *    - Search queries the name AND description fields.
 *
 * 3. Category Filter
 *    - Use fetchCategories() to get available categories with counts.
 *    - Filter + search should compose (intersection).
 *    - Changing filter should reset pagination.
 *
 * 4. State Management
 *    - Loading state (initial load vs. loading more).
 *    - Error state with retry (API randomly fails ~5%).
 *    - Empty state when filters produce no results.
 *    - Distinguish "no results for this filter" from "no miniapps at all".
 *
 * 5. Performance
 *    - Don't re-fetch categories every time search changes.
 *    - Consider whether list items need memoization.
 *    - Search debounce should cancel on unmount.
 *
 * 6. Navigation
 *    - Each card links to /miniapps/:id.
 *    - Consider preserving scroll position on back navigation.
 */

function getEmptyMessage(
  search: string,
  category: MiniappCategory | null,
): string {
  if (search && category) {
    return `No miniapps match "${search}" in ${category}.`;
  }
  if (search) {
    return `No miniapps match "${search}".`;
  }
  if (category) {
    return `No miniapps in ${category}.`;
  }
  return "No miniapps found.";
}

function MiniappListPage() {
  const [searchInput, setSearchInput] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<MiniappCategory | null>(null);
  const debouncedSearch = useDebouncedValue(searchInput);
  const { categories, isLoading: categoriesLoading } = useCategories();

  const { items, total, hasMore, status, error, loadMore, retry } =
    usePaginatedMiniapps({
      search: debouncedSearch,
      category: selectedCategory,
    });

  const isInitialLoading = status === "loading" && items.length === 0;
  const isLoadingMore = status === "loading-more";

  return (
    <div className="miniapp-list-page">
      <h2>Miniapps</h2>
      <SearchBar value={searchInput} onChange={setSearchInput} />
      <CategoryFilter
        categories={categories}
        selected={selectedCategory}
        onChange={setSelectedCategory}
        isLoading={categoriesLoading}
      />

      {isInitialLoading ? (
        <LoadingState />
      ) : status === "error" && items.length === 0 ? (
        <ErrorState message={error ?? undefined} onRetry={retry} />
      ) : items.length === 0 ? (
        <EmptyState
          message={getEmptyMessage(debouncedSearch, selectedCategory)}
        />
      ) : (
        <>
          <p className="miniapp-list-page__count">
            Showing {items.length} of {total}
          </p>
          <ul className="miniapp-list">
            {items.map((miniapp) => (
              <li key={miniapp.id}>
                <Link
                  to={`/miniapps/${miniapp.id}`}
                  className="miniapp-list__link"
                >
                  <MiniappCard miniapp={miniapp} />
                </Link>
              </li>
            ))}
          </ul>

          {status === "error" && (
            <ErrorState message={error ?? undefined} onRetry={retry} />
          )}

          {hasMore && (
            <div className="miniapp-list-page__load-more">
              <button type="button" onClick={loadMore} disabled={isLoadingMore}>
                {isLoadingMore ? "Loading more..." : "Load more"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default MiniappListPage;
