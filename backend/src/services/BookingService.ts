import prisma from '../lib/prisma';
import { ScheduleService } from './ScheduleService';
import { TimeGateService } from './TimeGateService';

/**
 * BookingService – creates and releases bookings while enforcing
 * every business rule specified in the requirements.
 */
export class BookingService {
  /* ================================================================== */
  /*  CREATE                                                             */
  /* ================================================================== */

  static async createBooking(employeeId: string, seatId: number, date: string) {
    /* --- Rule 1: time gate ----------------------------------------- */
    if (!TimeGateService.isBookingWindowOpen()) {
      throw new Error('Booking is only allowed after 3:00 PM');
    }

    /* --- Rule 2: must be tomorrow ---------------------------------- */
    if (date !== TimeGateService.getTomorrowDate()) {
      throw new Error("Booking is only allowed for tomorrow's date");
    }

    /* --- Rule 3: no weekends --------------------------------------- */
    const dateObj = new Date(date + 'T00:00:00');
    const dow = dateObj.getDay();
    if (dow === 0 || dow === 6) {
      throw new Error('Weekend dates are fully blocked for booking');
    }

    /* --- Rule 4: max 1 active booking per employee per day --------- */
    const existing = await prisma.booking.findFirst({
      where: { employeeId, date, status: 'ACTIVE' },
    });
    if (existing) {
      throw new Error('You already have an active booking for this date');
    }

    /* --- Seat must exist and be free -------------------------------- */
    const seat = await prisma.seat.findUnique({ where: { id: seatId } });
    if (!seat) throw new Error('Seat not found');

    const seatTaken = await prisma.booking.findFirst({
      where: { seatId, date, status: 'ACTIVE' },
    });
    if (seatTaken) throw new Error('This seat is already booked');

    /* --- Resolve employee ------------------------------------------ */
    const employee = await prisma.employee.findUnique({ where: { id: employeeId } });
    if (!employee) throw new Error('Employee not found');

    const activeBatch = ScheduleService.getActiveBatch(dateObj);
    const isActiveBatch = activeBatch === employee.batchId;

    /* --- Determine seat category ----------------------------------- */
    let seatCategory: string;

    if (isActiveBatch) {
      /* Rule 5: active batch books ASSIGNED / BUFFER / TEMP_BUFFER */
      const wasReleased = await prisma.booking.findFirst({
        where: { seatId, date, status: 'RELEASED' },
      });

      if (wasReleased) {
        seatCategory = 'TEMP_BUFFER';
      } else if (seat.type === 'ASSIGNED') {
        seatCategory = 'ASSIGNED';
      } else {
        // BUFFER seat – only allowed when all ASSIGNED seats are filled
        const assignedSeats = await prisma.seat.findMany({ where: { type: 'ASSIGNED' } });
        const assignedIds = assignedSeats.map((s) => s.id);
        const bookedAssigned = await prisma.booking.count({
          where: { date, status: 'ACTIVE', seatId: { in: assignedIds } },
        });
        if (bookedAssigned < assignedSeats.length) {
          throw new Error('Buffer seats are only available after all assigned seats are filled');
        }
        seatCategory = 'BUFFER';
      }
    } else {
      /* Rule 6: non-active batch books FLOATER */
      if (!activeBatch) throw new Error('Cannot book on weekends');
      seatCategory = 'FLOATER';
    }

    /* --- Persist --------------------------------------------------- */
    const booking = await prisma.booking.create({
      data: { employeeId, seatId, date, seatCategory, status: 'ACTIVE' },
      include: { seat: true },
    });

    return booking;
  }

  /* ================================================================== */
  /*  RELEASE                                                            */
  /* ================================================================== */

  static async releaseBooking(bookingId: string, employeeId: string) {
    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new Error('Booking not found');
    if (booking.employeeId !== employeeId) throw new Error('Not your booking');
    if (booking.status !== 'ACTIVE') throw new Error('Booking is already released');

    /* Rule 7 & 10: release at any time before midnight.
       The released seat becomes TEMP_BUFFER (or returns to FLOATER pool)
       for the remainder of the day.  We just flip status here; pool
       determination is handled dynamically by SeatPoolService.          */
    return prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'RELEASED' },
      include: { seat: true },
    });
  }

  /* ================================================================== */
  /*  QUERY                                                              */
  /* ================================================================== */

  static async getMyBooking(employeeId: string, date: string) {
    return prisma.booking.findFirst({
      where: { employeeId, date, status: 'ACTIVE' },
      include: { seat: true },
    });
  }
}
