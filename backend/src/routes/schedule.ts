import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { ScheduleService } from '../services/ScheduleService';
import { SeatPoolService } from '../services/SeatPoolService';
import { TimeGateService } from '../services/TimeGateService';
import prisma from '../lib/prisma';

const router = Router();

/**
 * GET /schedule?weeks=2
 * Returns the 2-week (default) day-by-day schedule enriched with:
 *   - which batch is active
 *   - the logged-in user's status (Working / Floater / Off)
 *   - seats still available
 *   - the user's booking (if any) for that day
 *   - booking-window metadata (countdown, tomorrow's date)
 */
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const weeks = Math.min(parseInt(req.query.weeks as string) || 2, 8);
    const userId = req.user!.id;
    const userBatchId = req.user!.batchId;

    const schedule = ScheduleService.getSchedule(weeks);

    const enriched = await Promise.all(
      schedule.map(async (day) => {
        const dateObj = new Date(day.date + 'T00:00:00');
        const userStatus = ScheduleService.getUserStatus(dateObj, userBatchId);
        const seatsAvailable = await SeatPoolService.getAvailableCount(day.date);

        const myBooking = await prisma.booking.findFirst({
          where: { employeeId: userId, date: day.date, status: 'ACTIVE' },
          include: { seat: true },
        });

        return {
          ...day,
          userStatus,
          seatsAvailable,
          userBooking: myBooking
            ? {
                id: myBooking.id,
                seatNumber: myBooking.seat.seatNumber,
                seatCategory: myBooking.seatCategory,
                status: myBooking.status,
              }
            : null,
        };
      }),
    );

    res.json({
      days: enriched,
      bookingWindowOpen: TimeGateService.isBookingWindowOpen(),
      timeUntilOpen: TimeGateService.getTimeUntilOpen(),
      tomorrowDate: TimeGateService.getTomorrowDate(),
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
