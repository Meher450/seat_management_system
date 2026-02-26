import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { BookingService } from '../services/BookingService';

const router = Router();

/** POST /bookings – create a booking (all rules enforced server-side). */
router.post('/', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const { seatId, date } = req.body;
    if (!seatId || !date) {
      res.status(400).json({ error: 'seatId and date are required' });
      return;
    }
    const booking = await BookingService.createBooking(req.user!.id, seatId, date);
    res.json({ booking });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/** DELETE /bookings/:id – release a booking. */
router.delete('/:id', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const booking = await BookingService.releaseBooking(req.params.id, req.user!.id);
    res.json({ booking });
  } catch (err: any) {
    res.status(400).json({ error: err.message });
  }
});

/** GET /bookings/my?date=YYYY-MM-DD – current user's active booking for a date. */
router.get('/my', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const date = req.query.date as string;
    if (!date) {
      res.status(400).json({ error: 'date query param is required' });
      return;
    }
    const booking = await BookingService.getMyBooking(req.user!.id, date);
    res.json({ booking });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
