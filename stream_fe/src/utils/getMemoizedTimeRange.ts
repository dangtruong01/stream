import type { TSnapshotTime } from '@/services/priceHistory/types';

export const getMemoizedTimeRange = (view: FilterTimes) => {
  const endTime = new Date();
  const startTime = new Date();

  switch (view) {
    case '1d':
      startTime.setDate(endTime.getDate() - 1);
      break;
    case '1w':
      startTime.setDate(endTime.getDate() - 7);
      break;
    case '1m':
      startTime.setMonth(endTime.getMonth() - 1);
      break;
    case '1y':
      startTime.setFullYear(endTime.getFullYear() - 1);
      break;
    default:
      startTime.setFullYear(endTime.getFullYear() - 5);
      break;
  }

  return {
    start: startTime.getTime(),
    end: endTime.getTime(),
  };
};
export const getTimeChart = (view: FilterTimes): TSnapshotTime => {
  let time: TSnapshotTime = '1m';
  switch (view) {
    case '1w':
      time = '30m';
      break;
    case '1m':
      time = '4h';
      break;
    case '1y':
      time = '1d';
      break;
    case 'all':
      time = '1d';
      break;
    default:
      time = '1m';
      break;
  }
  return time;
};
