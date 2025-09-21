import { useMemo } from 'react';

import type { TPriceHistoryResponse } from '@/services/priceHistory/types';
import { handleBignumber } from '@/utils/handleBignumber';

interface UseFormattedPriceHistoryProps {
  priceHistoryData?: TPriceHistoryResponse;
  bet: { type: 'single' | 'multiple' };
  betState: { type: string };
}
export const useFormattedPriceHistory = ({
  priceHistoryData,
  bet,
  betState,
}: UseFormattedPriceHistoryProps) => {
  return useMemo(() => {
    if (!priceHistoryData?.data || !Array.isArray(priceHistoryData.data)) {
      return bet.type === 'single' ? { yes: [], no: [] } : {};
    }

    if (bet.type === 'single') {
      const result: { yes: number[][]; no: number[][] } = { yes: [], no: [] };

      priceHistoryData.data.forEach((priceEvent) => {
        priceEvent.data.forEach((item) => {
          const timestamp = Number(item?.timestamp) * 1000;

          if (
            item?.yesPrice !== undefined &&
            item?.yesPrice !== null &&
            !Number.isNaN(item.yesPrice)
          ) {
            result.yes.push([
              timestamp,
              Number(handleBignumber.divideDecimal(item.yesPrice)),
            ]);
          }

          if (
            item?.noPrice !== undefined &&
            item?.noPrice !== null &&
            !Number.isNaN(item.noPrice)
          ) {
            result.no.push([
              timestamp,
              Number(handleBignumber.divideDecimal(item.noPrice)),
            ]);
          }
        });
      });

      result.yes.sort((a, b) => a[0] - b[0]);
      result.no.sort((a, b) => a[0] - b[0]);

      return result;
    }

    const result: { [name: string]: number[][] } = {};

    priceHistoryData.data.forEach((priceEvent) => {
      const { name } = priceEvent;
      result[name] = [];

      priceEvent.data.forEach((item) => {
        const timestamp = Number(item?.timestamp) * 1000;

        if (
          item?.yesPrice !== undefined &&
          item?.yesPrice !== null &&
          !Number.isNaN(item.yesPrice)
        ) {
          result[name].push([
            timestamp,
            Number(handleBignumber.divideDecimal(item.yesPrice)),
          ]);
        }
      });

      result[name].sort((a, b) => a[0] - b[0]);
    });

    return result;
  }, [priceHistoryData?.data, bet.type, betState.type, handleBignumber]);
};
