import type { PayloadAction } from '@reduxjs/toolkit';
import { createSlice } from '@reduxjs/toolkit';

import { SLIPPAGE } from '@/constants';

export interface SettingsState {
  slippage: number;
  txDeadline: number;
}

const initialState: SettingsState = {
  slippage: SLIPPAGE, // Default
  txDeadline: 20,
};

const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    updateSlippage: (state, action: PayloadAction<number>) => {
      state.slippage = action.payload;
    },
    updateTxDeadline: (state, action: PayloadAction<number>) => {
      state.txDeadline = action.payload;
    },
    loadSettingsFromStorage: (state) => {
      const storedSlippage = localStorage.getItem('SLIPPAGE');
      const storedDeadline = localStorage.getItem('TXDEADLINE');

      if (storedSlippage) {
        state.slippage = Number(storedSlippage);
      }
      if (storedDeadline) {
        state.txDeadline = Number(storedDeadline);
      }
    },
  },
});

export const { updateSlippage, updateTxDeadline, loadSettingsFromStorage } =
  settingsSlice.actions;
export const selectSettings = (state: any): SettingsState => state.settings;

export default settingsSlice.reducer;
