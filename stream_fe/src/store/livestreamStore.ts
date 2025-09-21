import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { LivestreamFormData } from '@/modules/CreateLive/schema';

interface LivestreamState {
  livestreams: LivestreamFormData[];
  addLivestream: (data: LivestreamFormData) => void;
  clearLivestreams: () => void;
}

export const useLivestreamStore = create<LivestreamState>()(
  persist(
    (set) => ({
      livestreams: [],
      addLivestream: (data) =>
        set((state) => ({
          livestreams: [...state.livestreams, data],
        })),
      clearLivestreams: () => set({ livestreams: [] }),
    }),
    {
      name: 'livestreams',
    },
  ),
);
