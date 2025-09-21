import { setHours, setMilliseconds, setMinutes, setSeconds } from 'date-fns';

import { toEpoch } from './toEpoch';

export const dateToMilliseconds = (date: Date, justDate = false) => {
  if (justDate) {
    const d = setHours(
      setMinutes(setSeconds(setMilliseconds(date, 0), 0), 0),
      0,
    );

    return toEpoch(d);
  }
  return toEpoch(setSeconds(setMilliseconds(date, 0), 0));
};
export function getEpochAtMidnightEST(dateStr: string) {
  // Format: 'YYYY-MM-DD'
  const date = new Date(`${dateStr}T00:00:00-05:00`);
  return Math.floor(date.getTime() / 1000);
}
