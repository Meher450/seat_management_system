import prisma from '../lib/prisma';
import { ScheduleService } from './ScheduleService';

/* ---------- public types ---------- */

export interface SeatStatus {
  id: number;
  seatNumber: number;
  baseType: string;                           // ASSIGNED | BUFFER (physical)
  status: 'AVAILABLE' | 'BOOKED' | 'YOURS';
  category: string | null;                    // booking-pool category or null if unavailable to this user
  bookedBy?: string;
  bookingId?: string;
}

/* ---------- service ---------- */

export class SeatPoolService {
  /**
   * Return the full seat map for a given date, personalised for the
   * requesting employee (their batch determines which pool they see).
   */
  static async getSeatStatuses(
    date: string,
    userId: string,
    userBatchId: string,
  ): Promise<SeatStatus[]> {
    const dateObj = new Date(date + 'T00:00:00');
    const activeBatch = ScheduleService.getActiveBatch(dateObj);
    const isActiveBatch = activeBatch === userBatchId;

    // All seats ordered by number
    const seats = await prisma.seat.findMany({ orderBy: { seatNumber: 'asc' } });

    // Active bookings for that date
    const activeBookings = await prisma.booking.findMany({
      where: { date, status: 'ACTIVE' },
      include: { employee: true },
    });

    // Released bookings for that date (used for TEMP_BUFFER detection)
    const releasedBookings = await prisma.booking.findMany({
      where: { date, status: 'RELEASED' },
    });

    const bookedSeatIds = new Set(activeBookings.map((b) => b.seatId));
    const releasedSeatIds = new Set(releasedBookings.map((b) => b.seatId));

    // How many ASSIGNED seats (1-40) are still free? Needed for BUFFER unlock rule
    const freeAssignedCount = seats.filter(
      (s) => s.type === 'ASSIGNED' && !bookedSeatIds.has(s.id),
    ).length;

    return seats.map((seat) => {
      /* ---- seat is actively booked ---- */
      const booking = activeBookings.find((b) => b.seatId === seat.id);
      if (booking) {
        const isYours = booking.employeeId === userId;
        return {
          id: seat.id,
          seatNumber: seat.seatNumber,
          baseType: seat.type,
          status: isYours ? ('YOURS' as const) : ('BOOKED' as const),
          category: booking.seatCategory,
          bookedBy: booking.employee.name,
          bookingId: isYours ? booking.id : undefined,
        };
      }

      /* ---- seat is available – determine pool category ---- */
      let category: string | null = null;

      if (isActiveBatch) {
        // Was this seat previously released today? → TEMP_BUFFER
        if (releasedSeatIds.has(seat.id)) {
          category = 'TEMP_BUFFER';
        } else if (seat.type === 'ASSIGNED') {
          category = 'ASSIGNED';
        } else if (seat.type === 'BUFFER') {
          // BUFFER only unlocks when ALL assigned seats are filled
          category = freeAssignedCount === 0 ? 'BUFFER' : null;
        }
      } else if (activeBatch) {
        // Non-active batch → everything available is FLOATER
        category = 'FLOATER';
      }
      // If activeBatch is null (weekend), category stays null → no booking

      return {
        id: seat.id,
        seatNumber: seat.seatNumber,
        baseType: seat.type,
        status: 'AVAILABLE' as const,
        category,
      };
    });
  }

  /** Simple count of seats that are not actively booked on that day. */
  static async getAvailableCount(date: string): Promise<number> {
    const booked = await prisma.booking.count({
      where: { date, status: 'ACTIVE' },
    });
    return 50 - booked;
  }
}
