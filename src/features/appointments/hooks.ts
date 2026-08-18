import { useCallback, useEffect, useMemo, useState } from 'react';

import { ApiError } from '@/lib/errors';
import { isFuture, isToday } from '@/lib/jalali';

import { fetchCenterAppointments, updateAppointmentStatus } from './api';
import type { AppointmentStatus, CenterAppointment } from './types';

export type AppointmentFilter = 'today' | 'upcoming' | 'pending' | 'all';

export const FILTER_LABELS: Record<AppointmentFilter, string> = {
  today: 'امروز',
  upcoming: 'پیش‌رو',
  pending: 'در انتظار',
  all: 'همه',
};

export function useCenterAppointments(centerId: string | null) {
  const [items, setItems] = useState<CenterAppointment[]>([]);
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
        setItems(await fetchCenterAppointments(centerId));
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

  /**
   * Applies the change locally first so the list responds instantly, then
   * rolls back if the server rejects it.
   */
  const changeStatus = useCallback(
    async (id: string, status: AppointmentStatus) => {
      const previous = items;
      setItems((list) =>
        list.map((a) => (a.id === id ? { ...a, status } : a)),
      );

      try {
        await updateAppointmentStatus(id, status);
      } catch (e) {
        setItems(previous);
        throw e as ApiError;
      }
    },
    [items],
  );

  const counts = useMemo(
    () => ({
      today: items.filter(
        (a) => isToday(a.startTime) && a.status !== 'CANCELLED',
      ).length,
      pending: items.filter((a) => a.status === 'PENDING').length,
      total: items.length,
    }),
    [items],
  );

  const filter = useCallback(
    (mode: AppointmentFilter): CenterAppointment[] => {
      switch (mode) {
        case 'today':
          return items
            .filter((a) => isToday(a.startTime))
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
        case 'upcoming':
          return items
            .filter(
              (a) =>
                isFuture(a.startTime) &&
                a.status !== 'CANCELLED' &&
                a.status !== 'DONE',
            )
            .sort((a, b) => a.startTime.localeCompare(b.startTime));
        case 'pending':
          return items.filter((a) => a.status === 'PENDING');
        case 'all':
        default:
          return items;
      }
    },
    [items],
  );

  return {
    items,
    loading,
    refreshing,
    error,
    counts,
    filter,
    changeStatus,
    reload: () => load('initial'),
    refresh: () => load('refresh'),
  };
}