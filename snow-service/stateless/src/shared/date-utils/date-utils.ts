export const getISOString = () => {
  return new Date().toISOString();
};

export function isDateBeforeToday(dateToCheck: string): boolean {
  const currentDate = new Date();
  const futureDate = new Date(dateToCheck);

  // reset the time part of both dates to midnight to compare only the date part
  currentDate.setHours(0, 0, 0, 0);
  futureDate.setHours(0, 0, 0, 0);

  return futureDate < currentDate;
}

export function addMonthsToISODate(
  isoDate: string,
  monthsToAdd: number,
): { originalDate: string; newDate: string } {
  const date = new Date(isoDate);

  date.setMonth(date.getMonth() + monthsToAdd);

  const originalDate = isoDate.split('T')[0];
  const newDate = date.toISOString().split('T')[0];

  return { originalDate: originalDate, newDate: newDate };
}

export function adjustToFutureDate(dateString: string): string {
  const today = new Date();
  const [year, month, day] = dateString.split('-').map(Number);

  const inputDate = new Date(Date.UTC(year, month - 1, day));
  const todayUTC = new Date(
    Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()),
  );

  if (inputDate < todayUTC) {
    inputDate.setUTCFullYear(todayUTC.getUTCFullYear());

    if (inputDate < todayUTC) {
      inputDate.setUTCFullYear(inputDate.getUTCFullYear() + 1);
    }
  }

  return inputDate.toISOString().split('T')[0];
}

export function formatISODatetimeForScheduler(isoString: string): string {
  const date = new Date(isoString);

  const pad = (num: number): string => num.toString().padStart(2, '0');

  const year = date.getUTCFullYear();
  const month = pad(date.getUTCMonth() + 1); // Zero based month returned from getUTCMonth
  const day = pad(date.getUTCDate());
  const hours = pad(date.getUTCHours());
  const minutes = pad(date.getUTCMinutes());
  const seconds = pad(date.getUTCSeconds());

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
}

export const generateMonthlyCron = (date: string) => {
  const parsedDate = new Date(date);
  if (isNaN(parsedDate.getTime())) {
    throw new Error('Invalid date format, ISO date required.');
  }

  const dayOfMonth = parsedDate.getUTCDate();
  const hours = parsedDate.getUTCHours();
  const minutes = parsedDate.getUTCMinutes();

  return `${minutes} ${hours} ${dayOfMonth} * ? *`;
};
