import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

import authRoutes from './routes/auth';
import scheduleRoutes from './routes/schedule';
import seatRoutes from './routes/seats';
import bookingRoutes from './routes/bookings';
import adminRoutes from './routes/admin';

const app = express();
const PORT = parseInt(process.env.PORT || '3001', 10);

/* ---- middleware ---- */
app.use(cors());
app.use(express.json());

/* ---- routes ---- */
app.use('/auth', authRoutes);
app.use('/schedule', scheduleRoutes);
app.use('/seats', seatRoutes);
app.use('/bookings', bookingRoutes);
app.use('/admin', adminRoutes);

/* ---- health ---- */
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

/* ---- start ---- */
app.listen(PORT, () => {
  console.log(`[seat-booking] API server listening on http://localhost:${PORT}`);
});
