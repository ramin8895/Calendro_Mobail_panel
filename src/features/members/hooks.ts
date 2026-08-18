import { useCallback, useEffect, useState } from 'react';

import { ApiError } from '@/lib/errors';

import {
  assignService,
  createMember,
  deleteMember,
  fetchMembers,
  unassignService,
} from './api';
import type { AssignServicePayload, CenterMember, CreateMemberPayload } from './types';

export function useMembers(centerId: string | null) {
  const [items, setItems] = useState<CenterMember[]>([]);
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
        setItems(await fetchMembers(centerId));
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
    async (payload: CreateMemberPayload) => {
      if (!centerId) return;
      const created = await createMember(centerId, payload);
      setItems((list) => [...list, created]);
    },
    [centerId],
  );

  const remove = useCallback(
    async (id: string) => {
      if (!centerId) return;
      const previous = items;
      setItems((list) => list.filter((m) => m.id !== id));
      try {
        await deleteMember(centerId, id);
      } catch (e) {
        setItems(previous);
        throw e as ApiError;
      }
    },
    [centerId, items],
  );

  /**
   * Assignment state lives in a join table, so after any change the list is
   * re-fetched rather than patched locally — that keeps the checkboxes honest
   * even if the backend applies its own rules.
   */
  const assign = useCallback(
    async (memberId: string, payload: AssignServicePayload) => {
      if (!centerId) return;
      await assignService(centerId, memberId, payload);
      await load('refresh');
    },
    [centerId, load],
  );

  const unassign = useCallback(
    async (memberId: string, serviceId: string) => {
      if (!centerId) return;
      await unassignService(centerId, memberId, serviceId);
      await load('refresh');
    },
    [centerId, load],
  );

  return {
    items,
    loading,
    refreshing,
    error,
    add,
    remove,
    assign,
    unassign,
    reload: () => load('initial'),
    refresh: () => load('refresh'),
  };
}