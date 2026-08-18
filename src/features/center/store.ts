import { create } from 'zustand';

import { ApiError } from '@/lib/errors';

import { fetchMyCenters } from './api';
import type { Center } from './types';

export type CenterLoadStatus = 'idle' | 'loading' | 'ready' | 'error';

type CenterState = {
  status: CenterLoadStatus;
  centers: Center[];
  activeCenterId: string | null;
  error: string | null;

  load: () => Promise<void>;
  setActiveCenter: (id: string) => void;
  /** Swap in a freshly updated center without a full refetch. */
  replaceCenter: (updated: Center) => void;
  reset: () => void;
};

/**
 * Source of truth for "does this owner have a center yet?".
 *
 * The User model has no centerId column — ownership lives on Center.ownerId —
 * so the only reliable answer comes from GET /centers/my.
 */
export const useCenterStore = create<CenterState>((set, getState) => ({
  status: 'idle',
  centers: [],
  activeCenterId: null,
  error: null,

  load: async () => {
    // Guard against the gate and the form both triggering a fetch at once.
    if (getState().status === 'loading') return;
    set({ status: 'loading', error: null });

    try {
      const centers = await fetchMyCenters();
      set((state) => ({
        status: 'ready',
        centers,
        activeCenterId:
          state.activeCenterId &&
          centers.some((c) => c.id === state.activeCenterId)
            ? state.activeCenterId
            : (centers[0]?.id ?? null),
      }));
    } catch (e) {
      set({ status: 'error', error: (e as ApiError).message });
    }
  },

  setActiveCenter: (id) => set({ activeCenterId: id }),

  replaceCenter: (updated) =>
    set((state) => ({
      centers: state.centers.map((c) => (c.id === updated.id ? updated : c)),
    })),

  reset: () =>
    set({ status: 'idle', centers: [], activeCenterId: null, error: null }),
}));

export const selectActiveCenter = (s: CenterState) =>
  s.centers.find((c) => c.id === s.activeCenterId) ?? s.centers[0] ?? null;

export const selectHasCenter = (s: CenterState) => s.centers.length > 0;