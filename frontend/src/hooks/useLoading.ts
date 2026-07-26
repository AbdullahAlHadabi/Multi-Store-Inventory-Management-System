import { useState, useCallback } from "react";

export function useLoading(initialState = false) {
  const [loading, setLoading] = useState(initialState);

  const withLoading = useCallback(async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
    setLoading(true);
    try {
      const result = await fn();
      return result;
    } catch {
      return undefined;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, setLoading, withLoading };
}
