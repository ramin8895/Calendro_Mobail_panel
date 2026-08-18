import { useCallback, useEffect, useState } from 'react';

import { ApiError } from '@/lib/errors';

import { fetchCenterCategories } from './api';
import type { CenterCategory } from './types';

/**
 * Categories come from the CenterCategory table, so they must be fetched —
 * hardcoding them in the app would break the moment an admin adds one.
 */
export function useCenterCategories() {
  const [categories, setCategories] = useState<CenterCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setCategories(await fetchCenterCategories());
    } catch (e) {
      setError((e as ApiError).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { categories, loading, error, reload: load };
}