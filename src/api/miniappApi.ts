import { Miniapp, MiniappCategory, PaginatedResponse } from "../types/miniapp";
import { miniapps } from "../data/miniapps";

const SIMULATED_DELAY_MS = 600;
const PAGE_SIZE = 6;

/**
 * Simulate network failure ~5% of the time.
 * Candidates should handle this gracefully.
 */
function maybeReject(): boolean {
  return Math.random() < 0.05;
}

/**
 * Fetch miniapps with pagination, search, and category filter.
 *
 * Candidates are expected to:
 * - Implement pagination (infinite scroll or load-more)
 * - Combine search and filter params
 * - Handle the occasional random failure
 * - Show appropriate loading/error/empty states
 */
export function fetchMiniapps(options?: {
  page?: number;
  search?: string;
  category?: MiniappCategory | null;
}): Promise<PaginatedResponse<Miniapp>> {
  const { page = 1, search = "", category = null } = options ?? {};

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (maybeReject()) {
        reject(new Error("NETWORK_ERROR: Request failed, please retry"));
        return;
      }

      let filtered = miniapps;

      if (search) {
        const q = search.toLowerCase();
        filtered = filtered.filter(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.description.toLowerCase().includes(q),
        );
      }

      if (category) {
        filtered = filtered.filter((m) => m.category === category);
      }

      const start = (page - 1) * PAGE_SIZE;
      const items = filtered.slice(start, start + PAGE_SIZE);

      resolve({
        items,
        total: filtered.length,
        page,
        pageSize: PAGE_SIZE,
        hasMore: start + PAGE_SIZE < filtered.length,
      });
    }, SIMULATED_DELAY_MS);
  });
}

/**
 * Fetch a single miniapp by ID.
 * Returns undefined if not found.
 */
export function fetchMiniappById(id: string): Promise<Miniapp | undefined> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (maybeReject()) {
        reject(new Error("NETWORK_ERROR: Request failed, please retry"));
        return;
      }
      resolve(miniapps.find((m) => m.id === id));
    }, SIMULATED_DELAY_MS);
  });
}

/**
 * Fetch available categories with counts.
 * Useful for building the category filter UI.
 */
export function fetchCategories(): Promise<
  Array<{ category: MiniappCategory; count: number }>
> {
  return new Promise((resolve) => {
    setTimeout(() => {
      const counts = new Map<MiniappCategory, number>();
      miniapps.forEach((m) => {
        counts.set(m.category, (counts.get(m.category) ?? 0) + 1);
      });
      resolve(
        Array.from(counts.entries()).map(([category, count]) => ({
          category,
          count,
        })),
      );
    }, 200);
  });
}
