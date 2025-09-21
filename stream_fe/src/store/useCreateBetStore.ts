import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface CreateBetState {
  createBetData: any[];
  setCreateBetData: (data: any) => void;
  clearCreateBetData: () => void;
}

export const useCreateBetStore = create<CreateBetState>()(
  persist(
    (set) => ({
      createBetData: [],
      setCreateBetData: (data) =>
        set((state) => ({
          createBetData: [...state.createBetData, data],
        })),
      clearCreateBetData: () => set({ createBetData: [] }),
    }),
    {
      name: 'create-bet',
    },
  ),
);
