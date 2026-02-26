import { format } from 'date-fns';

export type BookingStatus = 'ACTIVE' | 'RELEASED';
export type BookingCategory = 'ASSIGNED' | 'BUFFER' | 'FLOATER' | 'TEMP_BUFFER';

export interface Booking {
  id: string;
  employeeId: string;
  seatNumber: number;
  date: string;
  category: BookingCategory;
  status: BookingStatus;
}

const today = format(new Date(), 'yyyy-MM-dd');

/**
 * Pre-existing bookings for TODAY.
 * These represent bookings made yesterday after 3 PM (legitimate).
 * Tomorrow has NO bookings — consistent with RULE-09 (3 PM window).
 */
export const initialBookings: Booking[] = [
  { id: 'BK001', employeeId: 'E003', seatNumber: 5,  date: today, category: 'ASSIGNED', status: 'ACTIVE' },
  { id: 'BK002', employeeId: 'E007', seatNumber: 12, date: today, category: 'ASSIGNED', status: 'ACTIVE' },
  { id: 'BK003', employeeId: 'E009', seatNumber: 3,  date: today, category: 'ASSIGNED', status: 'ACTIVE' },
  { id: 'BK004', employeeId: 'E011', seatNumber: 18, date: today, category: 'ASSIGNED', status: 'ACTIVE' },
  { id: 'BK005', employeeId: 'E014', seatNumber: 22, date: today, category: 'ASSIGNED', status: 'ACTIVE' },
  { id: 'BK006', employeeId: 'E016', seatNumber: 8,  date: today, category: 'ASSIGNED', status: 'ACTIVE' },
  { id: 'BK007', employeeId: 'E019', seatNumber: 31, date: today, category: 'ASSIGNED', status: 'ACTIVE' },
  { id: 'BK008', employeeId: 'E002', seatNumber: 15, date: today, category: 'ASSIGNED', status: 'ACTIVE' },
  { id: 'BK009', employeeId: 'E005', seatNumber: 27, date: today, category: 'ASSIGNED', status: 'ACTIVE' },
  { id: 'BK010', employeeId: 'E021', seatNumber: 33, date: today, category: 'ASSIGNED', status: 'ACTIVE' },
  { id: 'BK011', employeeId: 'E023', seatNumber: 10, date: today, category: 'ASSIGNED', status: 'ACTIVE' },
  { id: 'BK012', employeeId: 'E008', seatNumber: 37, date: today, category: 'ASSIGNED', status: 'ACTIVE' },
  { id: 'BK013', employeeId: 'E045', seatNumber: 40, date: today, category: 'FLOATER', status: 'ACTIVE' },
  { id: 'BK014', employeeId: 'E052', seatNumber: 6,  date: today, category: 'FLOATER', status: 'ACTIVE' },
  { id: 'BK015', employeeId: 'E012', seatNumber: 20, date: today, category: 'ASSIGNED', status: 'RELEASED' },
];
