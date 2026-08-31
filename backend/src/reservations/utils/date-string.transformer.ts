import { ValueTransformer } from 'typeorm';

/**
 * MySQL DATE columns come back from the mysql2 driver as JS `Date`
 * objects set to local midnight. That's a classic footgun: serializing
 * that Date to JSON (or comparing it with `.toISOString()`) converts to
 * UTC first, which can shift the calendar day by one depending on the
 * server's timezone. Since we only ever need a plain 'YYYY-MM-DD' value
 * (no time-of-day arithmetic), this transformer keeps it a string
 * end-to-end and reads any Date object back out using LOCAL getters
 * (matching how it was constructed) instead of toISOString().
 */
export class DateStringTransformer implements ValueTransformer {
  to(date: string): string {
    return date;
  }

  from(date: string | Date): string {
    if (typeof date === 'string') {
      return date;
    }
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
