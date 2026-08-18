import { useCallback, useEffect, useMemo, useState } from 'react';

import { ApiError } from '@/lib/errors';

import { createShift, deleteShift, fetchShifts } from './api';
import {
  toMinutes,
  WEEKDAY_ORDER,
  type CreateWeeklyShiftPayload,
  type Weekday,
  type WeeklyShift,
} from './types';

export function useMemberShifts(centerId: string | null, memberId: string | null) {
  const [items, setItems] = useState<WeeklyShift[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (mode: 'initial' | 'refresh' = 'initial') => {
      if (!centerId || !memberId) {
        setItems([]);
        setLoading(false);
        return;
      }

      if (mode === 'refresh') setRefreshing(true);
      else setLoading(true);
      setError(null);

      try {
        setItems(await fetchShifts(centerId, memberId));
      } catch (e) {
        setError((e as ApiError).message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [centerId, memberId],
  );

  useEffect(() => {
    void load('initial');
  }, [load]);

  const add = useCallback(
    async (payload: CreateWeeklyShiftPayload) => {
      if (!centerId || !memberId) return;
      const created = await createShift(centerId, memberId, payload);
      setItems((list) => [...list, created]);
    },
    [centerId, memberId],
  );

  const remove = useCallback(
    async (shiftId: string) => {
      if (!centerId || !memberId) return;
      const previous = items;
      setItems((list) => list.filter((s) => s.id !== shiftId));
      try {
        await deleteShift(centerId, memberId, shiftId);
      } catch (e) {
        setItems(previous);
        throw e as ApiError;
      }
    },
    [centerId, memberId, items],
  );

  /** Grouped by weekday and sorted by start time, ready to render. */
  const byWeekday = useMemo(() => {
    const map = {} as Record<Weekday, WeeklyShift[]>;
    for (const day of WEEKDAY_ORDER) map[day] = [];

    for (const shift of items) {
      map[shift.weekday]?.push(shift);
    }
    for (const day of WEEKDAY_ORDER) {
      map[day].sort((a, b) => toMinutes(a.startTime) - toMinutes(b.startTime));
    }
    return map;
  }, [items]);

  return {
    items,
    byWeekday,
    loading,
    refreshing,
    error,
    add,
    remove,
    reload: () => load('initial'),
    refresh: () => load('refresh'),
  };
}