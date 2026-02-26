export interface Seat {
  seatNumber: number;
  type: 'ASSIGNED' | 'BUFFER';
}

export const seats: Seat[] = Array.from({ length: 50 }, (_, i) => ({
  seatNumber: i + 1,
  type: (i < 40 ? 'ASSIGNED' : 'BUFFER') as 'ASSIGNED' | 'BUFFER',
}));
