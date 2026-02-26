import { Router, Response } from 'express';
import { authMiddleware, adminMiddleware, AuthRequest } from '../middleware/auth';
import prisma from '../lib/prisma';

const router = Router();

/**
 * GET /admin/bookings?date=&batch=&status=
 * Admin-only: returns all bookings with optional filters.
 */
router.get(
  '/bookings',
  authMiddleware,
  adminMiddleware,
  async (req: AuthRequest, res: Response) => {
    try {
      const { date, batch, status } = req.query;

      const where: any = {};
      if (date) where.date = date as string;
      if (status) where.status = (status as string).toUpperCase();
      if (batch) where.employee = { batchId: (batch as string).toUpperCase() };

      const bookings = await prisma.booking.findMany({
        where,
        include: {
          employee: { include: { batch: true, squad: true } },
          seat: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 500,
      });

      res.json({ bookings });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },
);

export default router;
