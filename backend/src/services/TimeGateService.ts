import { format, addDays } from 'date-fns';

/**
 * TimeGateService – enforces the "after 3 PM" booking window
 * and resolves "tomorrow's date" for booking purposes.
 */
export class TimeGateService {
  static readonly BOOKING_HOUR = 15; // 15:00 local time

  /** True when the current server time is >= 3:00 PM. */
  static isBookingWindowOpen(): boolean {
    return new Date().getHours() >= this.BOOKING_HOUR;
  }

  /** Hours + minutes remaining until 3 PM, or null if already open. */
  static getTimeUntilOpen(): { hours: number; minutes: number } | null {
    const now = new Date();
    if (now.getHours() >= this.BOOKING_HOUR) return null;

    const target = new Date(now);
    target.setHours(this.BOOKING_HOUR, 0, 0, 0);
    const diffMs = target.getTime() - now.getTime();
    return {
      hours: Math.floor(diffMs / 3_600_000),
      minutes: Math.floor((diffMs % 3_600_000) / 60_000),
    };
  }

  /** Tomorrow's date as YYYY-MM-DD. */
  static getTomorrowDate(): string {
    return format(addDays(new Date(), 1), 'yyyy-MM-dd');
  }
}
