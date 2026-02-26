import { Router, Response } from 'express';
import { authMiddleware, AuthRequest } from '../middleware/auth';
import { SeatPoolService } from '../services/SeatPoolService';

const router = Router();

/**
 * GET /seats/available?date=YYYY-MM-DD
 * Returns the full 50-seat map with status + category for the requesting user.
 */
router.get('/available', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const date = req.query.date as string;
    if (!date) {
      res.status(400).json({ error: 'date query param is required (YYYY-MM-DD)' });
      return;
    }

    const seats = await SeatPoolService.getSeatStatuses(
      date,
      req.user!.id,
      req.user!.batchId,
    );

    res.json({ seats });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
