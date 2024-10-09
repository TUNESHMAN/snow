import {
  getISOString,
  isDateBeforeToday,
  addMonthsToISODate,
  adjustToFutureDate,
} from './date-utils';

describe('date-utils', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2024, 1, 1));
  });

  describe('getISOString', () => {
    it('should return the correct string value', () => {
      expect(getISOString()).toMatchInlineSnapshot(
        `"2024-02-01T00:00:00.000Z"`,
      );
    });
  });

  describe('isDateBeforeToday', () => {
    it('should return true if the date is before the current date', () => {
      expect(isDateBeforeToday('2010-01-01')).toEqual(true);
    });

    it('should return false if the date is before the current date', () => {
      expect(isDateBeforeToday('2040-11-03')).toEqual(false);
    });
  });

  describe('addMonthsToISODate', () => {
    it('should return the correct value', () => {
      expect(addMonthsToISODate('2024-08-01T00:00:00.000Z', 3)).toEqual({
        originalDate: '2024-08-01',
        newDate: '2024-11-01',
      });
    });
  });

  describe('adjustToFutureDate', () => {
    it('should return the correct year for a date in the past when the date is 2024-09-24 currently', () => {
      jest.setSystemTime(new Date(2024, 8, 24));

      expect(adjustToFutureDate('2023-06-01')).toEqual('2025-06-01');
    });

    it('should return the correct year for a date in the future when the date is 2024-09-24 currently but its the same year', () => {
      jest.setSystemTime(new Date(2024, 8, 24));

      expect(adjustToFutureDate('2023-12-01')).toEqual('2024-12-01');
    });

    it('should return the correct year for the current date when the date is 2024-09-24 currently', () => {
      jest.setSystemTime(new Date(2024, 8, 24));

      expect(adjustToFutureDate('2024-09-24')).toEqual('2024-09-24');
    });
  });
});
