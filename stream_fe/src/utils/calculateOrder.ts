import size from 'lodash/size';

import type { TOrderBookRow } from '@/services/markets/types';

import { handleBignumber } from './handleBignumber';

const avgPrice = (
  data: TOrderBookRow[],
  totalShares: string | number,
  isBuy: boolean,
): number => {
  if (Number(totalShares) === 0) {
    return 0;
  }
  const sharesNeeded = Number(totalShares);
  let totalCost = 0;
  let sharesFilled = 0;

  const sortedData = [...data].sort((a, b) => {
    if (isBuy) {
      // Buy: sort from high to low
      return Number(b.price) - Number(a.price);
    }
    // Sell: sort from low to high
    return Number(a.price) - Number(b.price);
  });

  for (const order of sortedData) {
    const orderPrice = Number(order.price);
    const orderLiquidity = Number(order.liquidity);

    if (sharesFilled >= sharesNeeded) {
      break;
    }

    const sharesToTake = Math.min(orderLiquidity, sharesNeeded - sharesFilled);

    totalCost += sharesToTake * orderPrice;
    sharesFilled += sharesToTake;
  }

  if (sharesFilled < sharesNeeded) {
    return sharesFilled === 0
      ? 0
      : Number((totalCost / sharesFilled / 10000).toFixed(2));
  }

  return Number((totalCost / sharesNeeded / 10000).toFixed(2));
};
function calculateCumulativeTotals(data: TOrderBookRow[]): TOrderBookRow[] {
  let cumulativeTotal = 0;

  return data.reduce<TOrderBookRow[]>((acc, entry) => {
    const price = parseInt(entry.price!);
    const liquidity = parseInt(entry.liquidity);
    const total = price * liquidity;

    cumulativeTotal += total;

    const updatedEntry = {
      ...entry,
      price: handleBignumber.divideDecimal(price),
      total: Number(handleBignumber.divideDecimal(cumulativeTotal)) / 100,
    };

    acc.push(updatedEntry);
    return acc;
  }, []);
}
function findClosestLessThanAmount(
  data: TOrderBookRow[],
  amount: number,
): TOrderBookRow {
  const lessThanAmount = data.filter((item) => Number(item.total) < amount);

  const closestItem = lessThanAmount.reduce((prev, current) => {
    return amount - Number(prev.total) < amount - Number(current.total)
      ? prev
      : current;
  });

  return closestItem;
}
// TODO:refactor
const calculateShares = (data: TOrderBookRow[], liquidity: string): number => {
  const targetAmount = Number(liquidity);
  let totalShares = 0;
  const newData = calculateCumulativeTotals(data);

  if (size(data) === 0 || !data) {
    return totalShares;
  }
  if (size(data) === 1) {
    if (targetAmount < Number(newData[0].total)) {
      totalShares =
        (targetAmount * Number(newData[0].liquidity)) /
        Number(newData[0].total);
    } else {
      totalShares = Number(newData[0].liquidity);
    }
    // return parseFloat(totalShares.toFixed(2));
    return Math.floor(totalShares);
  }
  // amount less than first total in orderbook
  if (targetAmount <= Number(newData[0].total)) {
    totalShares =
      (targetAmount * Number(newData[0].liquidity)) / Number(newData[0].total);
  } else {
    const item = findClosestLessThanAmount(newData, targetAmount);
    const totalRemaining = parseFloat(
      (targetAmount - Number(item?.total)).toFixed(2),
    );
    // Find the index of the found item
    const itemIndex = newData.indexOf(item);

    if (itemIndex + 1 < size(newData)) {
      let amountRemaining = 0;
      amountRemaining =
        totalRemaining / (Number(newData[itemIndex + 1].price) / 100);

      const totalLiquidityBeforeItem = newData
        .slice(0, itemIndex + 1) // Get all items before the found item
        .reduce((sum, current) => sum + Number(current.liquidity), 0);
      totalShares = amountRemaining + totalLiquidityBeforeItem;
    } else {
      totalShares = newData
        .slice(0, itemIndex + 1)
        .reduce((sum, current) => sum + Number(current.liquidity), 0);
    }
    return Math.floor(totalShares);
  }

  return Math.floor(totalShares);
};

export const calculateOrder = {
  avgPrice,
  calculateShares,
};
