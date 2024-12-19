import {
  addMonthsToISODate,
  adjustToFutureDate,
  formatISODatetimeForScheduler,
  generateMonthlyCron,
  getISOString,
  isDateBeforeToday,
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

  describe('formatISODatetimeForScheduler', () => {
    it('should return the date without the Z and milliseconds', () => {
      expect(formatISODatetimeForScheduler('2024-08-01T08:30:10.000Z')).toEqual(
        '2024-08-01T08:30:10',
      );
    });
  });

  describe('generateMonthlyCron', () => {
    describe('generateMonthlyCron', () => {
      it('should generate correct cron expression for valid date', () => {
        const date = '2023-12-25T10:30:00Z';
        const cronExpression = generateMonthlyCron(date);
        expect(cronExpression).toEqual('30 10 25 * ? *');
      });

      it('should throw error for invalid date format', () => {
        expect(() => generateMonthlyCron('invalid-date')).toThrow(
          'Invalid date format, ISO date required.',
        );
      });

      it('should generate correct cron expression for a date in January', () => {
        const date = '2024-01-01T05:00:00Z';
        const cronExpression = generateMonthlyCron(date);
        expect(cronExpression).toEqual('0 5 1 * ? *');
      });

      it('should generate correct cron expression for a date in January with a time set', () => {
        const date = '2024-01-01T05:30:00Z';
        const cronExpression = generateMonthlyCron(date);
        expect(cronExpression).toEqual('30 5 1 * ? *');
      });

      it('should generate correct cron expression for a date at the end of the month', () => {
        const date = '2024-02-29T23:59:00Z'; // Leap year consideration
        const cronExpression = generateMonthlyCron(date);
        expect(cronExpression).toEqual('59 23 29 * ? *');
      });

      it('should generate correct cron expression for a date with different UTC offset', () => {
        const date = '2024-06-15T00:00:00+09:00'; // JST timezone
        const cronExpression = generateMonthlyCron(date);
        expect(cronExpression).toEqual('0 15 14 * ? *'); // Adjusts to UTC
      });
    });
  });
});
