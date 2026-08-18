import { useCallback, useEffect, useState } from 'react';

import { ApiError } from '@/lib/errors';

import { createService, deleteService, fetchServices } from './api';
import type { CreateServicePayload, Service } from './types';

export function useServices(centerId: string | null) {
  const [items, setItems] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!centerId) {
        setItems([]);
        setLoading(false);
        return;
      }

      if (mode === 'refresh') setRefreshing(true);
      else setLoading(true);
      setError(null);

      try {
        setItems(await fetchServices(centerId));
      } catch (e) {
        setError((e as ApiError).message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [centerId],
  );

  useEffect(() => {
    void load('initial');
  }, [load]);

  const add = useCallback(
    async (payload: CreateServicePayload) => {
      if (!centerId) return;
      const created = await createService(centerId, payload);
      setItems((list) => [...list, created]);
    },
    [centerId],
  );

  const remove = useCallback(
    async (id: string) => {
      if (!centerId) return;
      const previous = items;
      setItems((list) => list.filter((s) => s.id !== id));
      try {
        await deleteService(centerId, id);
      } catch (e) {
        setItems(previous);
        throw e as ApiError;
      }
    },
    [centerId, items],
  );

  return {
    items,
    loading,
    refreshing,
    error,
    add,
    remove,
    reload: () => load('initial'),
    refresh: () => load('refresh'),
  };
}