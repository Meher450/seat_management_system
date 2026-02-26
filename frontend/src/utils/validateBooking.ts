import { isTomorrow, getDay, format, addDays } from 'date-fns';
import { Booking, BookingCategory } from '../mock/bookings';
import { seats } from '../mock/seats';
import { getScheduleForDate } from './schedule';

/* ------------------------------------------------------------------ */
/*  RULE-08 through RULE-18:                                          */
/*  Single validation entry-point that runs the exact 8-step          */
/*  sequence defined in the business rules spec.                      */
/* ------------------------------------------------------------------ */

export type ValidationResult =
  | { allowed: true; category: BookingCategory }
  | { allowed: false; reason: string };

/**
 * Run the full 8-step validation sequence.
 *
 *  Step 1 → Is the date a weekend?            block
 *  Step 2 → Is the date tomorrow?             block
 *  Step 3 → Is current time past 3 PM?        block
 *  Step 4 → Does employee already have a
 *           booking for this date?             block
 *  Step 5 → Is the seat already taken?        block
 *  Step 6 → Floater vs active-batch seat pool  block
 *  Step 7 → Buffer seat gating                 block
 *  Step 8 → All checks passed                  allow
 */
export function validateBooking(
  date: string,
  seatNumber: number,
  employeeId: string,
  employeeBatch: string,
  bookings: Booking[],
): ValidationResult {
  const dateObj = new Date(date + 'T00:00:00');
  const schedule = getScheduleForDate(dateObj);

  /* Step 1 — Weekend check (RULE-08) */
  const dow = getDay(dateObj);
  if (dow === 0 || dow === 6 || schedule.isWeekend) {
    return { allowed: false, reason: 'Booking is not allowed on weekends.' };
  }

  /* Step 2 — Tomorrow only (RULE-10, RULE-11) */
  const tomorrow = format(addDays(new Date(), 1), 'yyyy-MM-dd');
  if (date !== tomorrow || !isTomorrow(dateObj)) {
    return {
      allowed: false,
      reason: 'Booking is only allowed for tomorrow.',
    };
  }

  /* Step 3 — 3 PM window (RULE-09) */
  if (new Date().getHours() < 15) {
    return {
      allowed: false,
      reason: 'Booking opens at 3:00 PM. Please wait.',
    };
  }

  /* Step 4 — One active booking per day (RULE-03) */
  const dateBookings = bookings.filter((b) => b.date === date);
  const existingBooking = dateBookings.find(
    (b) => b.employeeId === employeeId && b.status === 'ACTIVE',
  );
  if (existingBooking) {
    return {
      allowed: false,
      reason: `You already have Seat ${existingBooking.seatNumber} booked for this day.`,
    };
  }

  /* Step 5 — Is the seat already taken? */
  const activeBookings = dateBookings.filter((b) => b.status === 'ACTIVE');
  const seatTaken = activeBookings.find((b) => b.seatNumber === seatNumber);
  if (seatTaken) {
    return { allowed: false, reason: 'This seat is already taken.' };
  }

  /* Step 6 — Floater vs active-batch seat pool (RULE-12, RULE-13, RULE-14) */
  const isFloater = schedule.floaterBatch === employeeBatch;
  const isActiveBatch = schedule.activeBatch === employeeBatch;

  if (isFloater) {
    // Floater employees can book any free seat as FLOATER
    return { allowed: true, category: 'FLOATER' };
  }

  if (!isActiveBatch) {
    // Neither active nor floater — should not happen on a weekday, but guard
    return {
      allowed: false,
      reason: 'You are not eligible to book on this day.',
    };
  }

  /* Step 7 — Buffer gating (RULE-02) */
  const seat = seats.find((s) => s.seatNumber === seatNumber);
  if (!seat) {
    return { allowed: false, reason: 'Invalid seat number.' };
  }

  // Check if this seat was released (for TEMP_BUFFER determination)
  const releasedBookings = dateBookings.filter((b) => b.status === 'RELEASED');
  const wasReleased = releasedBookings.some(
    (b) => b.seatNumber === seatNumber,
  );

  if (seat.type === 'BUFFER') {
    // BUFFER seats only open when all 40 ASSIGNED seats are booked (RULE-02)
    const assignedSeats = seats.filter((s) => s.type === 'ASSIGNED');
    const freeAssignedCount = assignedSeats.filter(
      (s) => !activeBookings.some((b) => b.seatNumber === s.seatNumber),
    ).length;

    if (freeAssignedCount > 0) {
      return {
        allowed: false,
        reason:
          'Buffer seats unlock only after all 40 assigned seats are booked.',
      };
    }
    return { allowed: true, category: 'BUFFER' };
  }

  // ASSIGNED seat — determine ASSIGNED vs TEMP_BUFFER (RULE-16, RULE-18)
  if (wasReleased) {
    return { allowed: true, category: 'TEMP_BUFFER' };
  }

  /* Step 8 — All checks passed */
  return { allowed: true, category: 'ASSIGNED' };
}

/* ------------------------------------------------------------------ */
/*  Convenience: check if booking is currently possible at all        */
/*  (Steps 1-3, 11 only — no seat-specific checks)                   */
/* ------------------------------------------------------------------ */

export interface BookingWindowStatus {
  canBookToday: boolean;
  reason?: string;
  isTomorrowWeekend: boolean;
}

export function getBookingWindowStatus(): BookingWindowStatus {
  const now = new Date();
  const tomorrow = addDays(now, 1);
  const tomorrowDow = getDay(tomorrow);
  const isTomorrowWeekend = tomorrowDow === 0 || tomorrowDow === 6;

  if (isTomorrowWeekend) {
    return {
      canBookToday: false,
      reason: 'Tomorrow is a weekend — booking is blocked.',
      isTomorrowWeekend: true,
    };
  }

  if (now.getHours() < 15) {
    return {
      canBookToday: false,
      reason: 'Booking opens at 3:00 PM.',
      isTomorrowWeekend: false,
    };
  }

  return { canBookToday: true, isTomorrowWeekend: false };
}
