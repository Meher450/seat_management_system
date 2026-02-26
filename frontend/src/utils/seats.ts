import { Booking } from '../mock/bookings';
import { seats, Seat } from '../mock/seats';
import { getScheduleForDate } from './schedule';

/* ------------------------------------------------------------------ */
/*  Seat Visual Status — used to drive rendering and click-ability    */
/* ------------------------------------------------------------------ */

export type SeatVisualStatus =
  | 'available'      // ASSIGNED seat, unbooked, active-batch user
  | 'yours'          // booked by current user
  | 'taken'          // booked by someone else
  | 'buffer'         // BUFFER seat, all assigned full, active-batch user
  | 'buffer-taken'   // BUFFER seat booked by another
  | 'floater'        // any free seat for floater-eligible user
  | 'temp-buffer'    // released (non-floater) seat, re-bookable
  | 'unavailable';   // weekend / buffer locked / not eligible

export interface SeatWithStatus extends Seat {
  status: SeatVisualStatus;
  bookedBy?: string;
  bookingId?: string;
}

/* ------------------------------------------------------------------ */
/*  SEAT STATUS RESOLUTION                                            */
/*                                                                    */
/*  Implements the full resolution table from the business rules:     */
/*                                                                    */
/*  If date is weekend                       → unavailable            */
/*  If booked by current user                → yours                  */
/*  If booked by someone else                → taken / buffer-taken   */
/*  If released (non-floater category)       → temp-buffer            */
/*  If released (floater category)           → floater (RULE-14)      */
/*  If seat 41-50, unbooked                  → buffer (if assigned    */
/*                                             full) else unavailable */
/*  If seat 1-40, unbooked                   → available              */
/*  If current user is floater-eligible      → all unbooked → floater */
/* ------------------------------------------------------------------ */

export function getSeatStatuses(
  date: string,
  userId: string,
  userBatch: string,
  bookings: Booking[],
): SeatWithStatus[] {
  const dateObj = new Date(date + 'T00:00:00');
  const schedule = getScheduleForDate(dateObj);
  const isActiveBatch = schedule.activeBatch === userBatch;
  const isFloaterBatch = schedule.floaterBatch === userBatch;

  const dateBookings = bookings.filter((b) => b.date === date);
  const activeBookings = dateBookings.filter((b) => b.status === 'ACTIVE');
  const releasedBookings = dateBookings.filter((b) => b.status === 'RELEASED');

  // Map of seatNumber → active booking
  const bookedSeatMap = new Map(activeBookings.map((b) => [b.seatNumber, b]));

  // Map of seatNumber → released booking (need category to distinguish
  // RULE-14: floater release returns to FLOATER pool, non-floater → TEMP_BUFFER)
  const releasedSeatMap = new Map(
    releasedBookings.map((b) => [b.seatNumber, b]),
  );

  // RULE-02/07: count free ASSIGNED seats to gate BUFFER access
  const assignedSeats = seats.filter((s) => s.type === 'ASSIGNED');
  const freeAssignedCount = assignedSeats.filter(
    (s) => !bookedSeatMap.has(s.seatNumber),
  ).length;

  return seats.map((seat): SeatWithStatus => {
    const booking = bookedSeatMap.get(seat.seatNumber);
    const released = releasedSeatMap.get(seat.seatNumber);

    /* ── RULE-08: Weekend → blocked ── */
    if (schedule.isWeekend || !schedule.activeBatch) {
      // If user still somehow has a booking on this seat, show it
      if (booking && booking.employeeId === userId) {
        return {
          ...seat,
          status: 'yours',
          bookingId: booking.id,
          bookedBy: booking.employeeId,
        };
      }
      return { ...seat, status: 'unavailable' };
    }

    /* ── Seat is actively booked ── */
    if (booking) {
      if (booking.employeeId === userId) {
        return {
          ...seat,
          status: 'yours',
          bookingId: booking.id,
          bookedBy: booking.employeeId,
        };
      }
      return {
        ...seat,
        status: seat.type === 'BUFFER' ? 'buffer-taken' : 'taken',
        bookedBy: booking.employeeId,
      };
    }

    /* ── Seat is NOT actively booked — resolve free-seat status ── */

    /* --- Floater-eligible user (RULE-12) --- */
    if (isFloaterBatch) {
      // RULE-14: A seat released from a floater booking returns to
      // the FLOATER pool. A seat released from a non-floater booking
      // also shows as FLOATER for floater users (since all free seats
      // are bookable as floater).
      return { ...seat, status: 'floater' };
    }

    /* --- Active-batch user --- */
    if (isActiveBatch) {
      // Check if seat was released
      if (released) {
        // RULE-14: floater releases → floater status (not available to
        // active batch as ASSIGNED — only if they re-book it they get
        // ASSIGNED/TEMP_BUFFER). For active-batch display we show it as
        // temp-buffer regardless because the seat is free and re-bookable.
        // RULE-16: non-floater releases → TEMP_BUFFER
        return { ...seat, status: 'temp-buffer' };
      }

      if (seat.type === 'ASSIGNED') {
        return { ...seat, status: 'available' };
      }

      // RULE-02: BUFFER seats (41-50) only open when all 40 ASSIGNED booked
      return {
        ...seat,
        status: freeAssignedCount === 0 ? 'buffer' : 'unavailable',
      };
    }

    // Fallback — should not reach for weekday employees
    return { ...seat, status: 'unavailable' };
  });
}

/* ------------------------------------------------------------------ */
/*  Available seat count for a given date (for dashboard display)     */
/* ------------------------------------------------------------------ */

export function getAvailableCount(date: string, bookings: Booking[]): number {
  const activeBookings = bookings.filter(
    (b) => b.date === date && b.status === 'ACTIVE',
  );
  return 50 - activeBookings.length;
}
