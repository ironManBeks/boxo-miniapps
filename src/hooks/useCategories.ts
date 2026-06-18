import { useEffect, useState } from "react";
import { fetchCategories } from "../api/miniappApi";
import { MiniappCategory } from "../types/miniapp";

interface CategoryCount {
  category: MiniappCategory;
  count: number;
}

export function useCategories() {
  const [categories, setCategories] = useState<CategoryCount[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetchCategories().then((data) => {
      if (!cancelled) {
        setCategories(data);
        setIsLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return { categories, isLoading };
}
