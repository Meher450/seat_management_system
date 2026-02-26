import {
  createContext,
  useContext,
  useState,
  useCallback,
  type ReactNode,
} from 'react';
import {
  type Booking,
  type BookingCategory,
  initialBookings,
} from '../mock/bookings';
import {
  validateBooking,
  type ValidationResult,
} from '../utils/validateBooking';

interface BookingContextType {
  bookings: Booking[];
  createBooking: (
    employeeId: string,
    employeeBatch: string,
    seatNumber: number,
    date: string,
  ) => ValidationResult;
  releaseBooking: (bookingId: string) => void;
  getBookingsForDate: (date: string) => Booking[];
  getUserBookingForDate: (userId: string, date: string) => Booking | undefined;
}

const BookingContext = createContext<BookingContextType>({
  bookings: [],
  createBooking: () => ({
    allowed: false,
    reason: 'Context not initialized.',
  }),
  releaseBooking: () => {},
  getBookingsForDate: () => [],
  getUserBookingForDate: () => undefined,
});

let nextId = initialBookings.length + 1;

export function BookingProvider({ children }: { children: ReactNode }) {
  const [bookings, setBookings] = useState<Booking[]>([...initialBookings]);

  /**
   * Attempt to create a booking. Runs the full 8-step validation
   * sequence first. Returns the validation result so the caller
   * can display the reason if blocked.
   */
  const createBooking = useCallback(
    (
      employeeId: string,
      employeeBatch: string,
      seatNumber: number,
      date: string,
    ): ValidationResult => {
      // Use the latest bookings via the callback form of setBookings
      // to avoid stale closures. We'll run validation inline and
      // only mutate if allowed.
      let result: ValidationResult = {
        allowed: false,
        reason: 'Unknown error.',
      };

      setBookings((prev) => {
        const validation = validateBooking(
          date,
          seatNumber,
          employeeId,
          employeeBatch,
          prev,
        );

        result = validation;

        if (!validation.allowed) {
          return prev; // no mutation
        }

        const id = `BK${String(nextId++).padStart(3, '0')}`;
        return [
          ...prev,
          {
            id,
            employeeId,
            seatNumber,
            date,
            category: validation.category,
            status: 'ACTIVE' as const,
          },
        ];
      });

      return result;
    },
    [],
  );

  /** RULE-15: Release an active booking */
  const releaseBooking = useCallback((bookingId: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId ? { ...b, status: 'RELEASED' as const } : b,
      ),
    );
  }, []);

  const getBookingsForDate = useCallback(
    (date: string) => bookings.filter((b) => b.date === date),
    [bookings],
  );

  const getUserBookingForDate = useCallback(
    (userId: string, date: string) =>
      bookings.find(
        (b) =>
          b.employeeId === userId && b.date === date && b.status === 'ACTIVE',
      ),
    [bookings],
  );

  return (
    <BookingContext.Provider
      value={{
        bookings,
        createBooking,
        releaseBooking,
        getBookingsForDate,
        getUserBookingForDate,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
}

export function useBookings() {
  return useContext(BookingContext);
}
