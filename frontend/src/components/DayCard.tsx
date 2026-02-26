import { useState, useEffect } from 'react';
import { format, isBefore, isTomorrow, isToday, isWeekend, startOfDay } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import {
  getScheduleForDate,
  isBookingWindowOpen,
  getTimeUntil3PM,
} from '../utils/schedule';
import { getAvailableCount } from '../utils/seats';
import { useAuth } from '../context/AuthContext';
import { useBookings } from '../context/BookingContext';

interface DayCardProps {
  date: Date;
}

export default function DayCard({ date }: DayCardProps) {
  const navigate = useNavigate();
  const { employee } = useAuth();
  const { bookings, getUserBookingForDate } = useBookings();

  const schedule = getScheduleForDate(date);
  const dateStr = format(date, 'yyyy-MM-dd');
  const userBatch = employee?.batch || '';

  /* RULE-08: Weekend is always OFF */
  const dateIsWeekend = isWeekend(date);

  const isAdmin = employee?.isAdmin ?? false;
  const userStatus = isAdmin
    ? (dateIsWeekend ? 'Off' : 'Admin')
    : schedule.isWeekend || dateIsWeekend
      ? 'Off'
      : schedule.activeBatch === userBatch
        ? 'Working'
        : 'Floater';

  const available = getAvailableCount(dateStr, bookings);
  const myBooking = employee
    ? getUserBookingForDate(employee.id, dateStr)
    : undefined;

  const today = startOfDay(new Date());
  const dateIsPast = isBefore(date, today);
  const dateIsToday = isToday(date);
  const dateIsTomorrow = isTomorrow(date);
  const isFull = available === 0;

  /* RULE-11: If tomorrow is a weekend, booking window never opens */
  const tomorrowIsWeekend = dateIsTomorrow && dateIsWeekend;

  const [windowOpen, setWindowOpen] = useState(
    tomorrowIsWeekend ? false : isBookingWindowOpen(),
  );
  const [countdown, setCountdown] = useState(getTimeUntil3PM());

  useEffect(() => {
    if (!dateIsTomorrow || windowOpen || tomorrowIsWeekend || isAdmin) return;
    const timer = setInterval(() => {
      const time = getTimeUntil3PM();
      setCountdown(time);
      if (!time) {
        setWindowOpen(true);
        clearInterval(timer);
      }
    }, 60_000);
    return () => clearInterval(timer);
  }, [dateIsTomorrow, windowOpen, tomorrowIsWeekend, isAdmin]);

  const borderColor = dateIsPast
    ? 'border-l-gray-200'
    : userStatus === 'Working'
      ? 'border-l-brand-500'
      : userStatus === 'Floater'
        ? 'border-l-accent-500'
        : userStatus === 'Admin'
          ? 'border-l-emerald-500'
          : 'border-l-gray-200';

  const statusColor =
    userStatus === 'Working'
      ? 'text-brand-600'
      : userStatus === 'Floater'
        ? 'text-accent-600'
        : userStatus === 'Admin'
          ? 'text-emerald-600'
          : 'text-lite';

  return (
    <div
      className={`bg-white rounded-lg shadow-card card-lift border border-edge border-l-4 ${borderColor} p-5 flex flex-col min-h-[200px] ${
        dateIsPast ? 'opacity-50' : ''
      }`}
    >
      {/* Row 1: Status + Badge */}
      <div className="flex items-center gap-2 mb-1">
        <span
          className={`text-[11px] font-bold uppercase tracking-wide ${dateIsPast ? 'text-lite' : statusColor}`}
        >
          {userStatus === 'Off' ? 'OFF' : userStatus.toUpperCase()}
        </span>
        {myBooking && !dateIsPast && (
          <span className="text-[10px] font-semibold bg-green-100 text-green-700 rounded px-1.5 py-0.5">
            Booked
          </span>
        )}
        {dateIsPast && (
          <span className="text-[10px] font-medium bg-gray-100 text-gray-500 rounded px-1.5 py-0.5">
            Passed
          </span>
        )}
        {dateIsToday && !dateIsPast && (
          <span className="text-[10px] font-semibold bg-brand-100 text-brand-700 rounded px-1.5 py-0.5">
            Today
          </span>
        )}
      </div>

      {/* Row 2: Date */}
      <div className="mb-3">
        <div className="text-sm font-semibold text-dark">
          {format(date, 'EEE,')}
        </div>
        <div className="text-sm text-dark">{format(date, 'MMM d')}</div>
      </div>

      {/* Row 3+: Details */}
      {!dateIsPast && (
        <div className="mt-auto">
          {isFull ? (
            <p className="text-xs text-red-500 font-medium">0 seats left</p>
          ) : (
            <p className="text-xs text-mid">{available} seats left</p>
          )}

          {/* Current booking */}
          {myBooking && (
            <div className="mt-2 flex items-center gap-2">
              <span className="text-xs font-semibold text-dark">
                Seat {myBooking.seatNumber}
              </span>
              {dateIsTomorrow && (
                <button
                  onClick={() => navigate(`/book?date=${dateStr}`)}
                  className="text-xs text-brand-600 font-medium hover:underline"
                >
                  Modify
                </button>
              )}
            </div>
          )}

          {/* Tomorrow actions (RULE-09, RULE-10, RULE-11) */}
          {dateIsTomorrow && !myBooking && !isAdmin && (
            <div className="mt-2">
              {tomorrowIsWeekend ? (
                <span className="text-[11px] text-lite italic">
                  Weekend — no booking
                </span>
              ) : !windowOpen && countdown ? (
                <span className="text-[11px] text-mid border border-edge rounded px-2 py-1 inline-block">
                  Opens in {countdown.hours}h {countdown.minutes}m
                </span>
              ) : windowOpen && !isFull ? (
                <button
                  onClick={() => navigate(`/book?date=${dateStr}`)}
                  className="bg-brand-600 text-white text-xs font-semibold rounded-md px-4 py-1.5 hover:bg-brand-700 transition-colors"
                >
                  Book Seat
                </button>
              ) : !windowOpen ? (
                <span className="text-xs text-mid italic">Opens at 3 PM</span>
              ) : null}
            </div>
          )}

          {/* Future non-bookable */}
          {!dateIsPast && !dateIsTomorrow && !dateIsToday && !myBooking && (
            <div className="mt-2">
              <span className="text-xs text-mid italic">
                {userStatus === 'Off' ? '' : 'Opens tomorrow'}
              </span>
            </div>
          )}

          {/* Today with no booking */}
          {dateIsToday && !myBooking && (
            <div className="mt-2">
              <span className="text-xs text-mid italic">No booking</span>
            </div>
          )}
        </div>
      )}

      {/* Past with no booking */}
      {dateIsPast && !myBooking && (
        <div className="mt-auto">
          <span className="text-xs text-lite italic">No booking</span>
        </div>
      )}
    </div>
  );
}
