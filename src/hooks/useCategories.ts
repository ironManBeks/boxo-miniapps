import { useEffect, useState } from "react";
import { isAbortError } from "../api/abortable";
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
    const controller = new AbortController();

    fetchCategories(controller.signal)
      .then((data) => {
        setCategories(data);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (isAbortError(err)) return;
        setIsLoading(false);
      });

    return () => controller.abort();
  }, []);

  return { categories, isLoading };
}
