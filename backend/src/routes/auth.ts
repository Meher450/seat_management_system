import { Router, Response } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../lib/prisma';

const JWT_SECRET = process.env.JWT_SECRET || 'seat-booking-secret-key-2026';
const router = Router();

router.post('/login', async (req, res: Response) => {
  try {
    const { employeeId } = req.body;
    if (!employeeId) {
      res.status(400).json({ error: 'employeeId is required' });
      return;
    }

    const employee = await prisma.employee.findUnique({
      where: { id: employeeId.toUpperCase() },
      include: { squad: true, batch: true },
    });

    if (!employee) {
      res.status(401).json({ error: 'Employee not found. Use EMP001–EMP050.' });
      return;
    }

    const token = jwt.sign(
      { id: employee.id, name: employee.name, batchId: employee.batchId, role: employee.role },
      JWT_SECRET,
      { expiresIn: '24h' },
    );

    res.json({
      token,
      employee: {
        id: employee.id,
        name: employee.name,
        squad: employee.squad.name,
        batch: employee.batch.name,
        batchId: employee.batchId,
        role: employee.role,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
