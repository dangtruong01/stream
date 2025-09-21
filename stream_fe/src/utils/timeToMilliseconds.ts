export const timeToMilliseconds = (time = new Date()) => {
  const h = time.getHours();
  const m = time.getMinutes();

  const res = (h * 60 + m) * 60 * 1000;

  if (res < 86400000 && res >= 43200000) return res;
  return res + 86400000;
};

export function convertTimeToMilliseconds(timeStr: string) {
  // Split the time string into hours, minutes, and seconds
  const [hours, minutes] = timeStr.split(':').map(Number);

  // Calculate milliseconds
  const hoursInMs = hours * 60 * 60 * 1000;
  const minutesInMs = minutes * 60 * 1000;

  return hoursInMs + minutesInMs;
}
