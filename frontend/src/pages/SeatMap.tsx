import { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { format, addDays, subDays } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { useBookings } from '../context/BookingContext';
import {
  getSeatStatuses,
  type SeatWithStatus,
} from '../utils/seats';
import { getScheduleForDate, canBookNow } from '../utils/schedule';
import SeatCell from '../components/SeatCell';
import ConfirmationBar from '../components/ConfirmationBar';

export default function SeatMap() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const { employee } = useAuth();
  const { bookings, createBooking, releaseBooking, getUserBookingForDate } =
    useBookings();

  const dateStr =
    params.get('date') || format(addDays(new Date(), 1), 'yyyy-MM-dd');
  const dateObj = new Date(dateStr + 'T00:00:00');
  const schedule = getScheduleForDate(dateObj);

  const [selectedSeat, setSelectedSeat] = useState<SeatWithStatus | null>(
    null,
  );
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [releaseConfirm, setReleaseConfirm] = useState(false);

  if (!employee) return null;

  const myBooking = getUserBookingForDate(employee.id, dateStr);
  const viewBatch = employee.batch || schedule.activeBatch || 'B1';
  const seatStatuses = getSeatStatuses(
    dateStr,
    employee.id,
    viewBatch,
    bookings,
  );

  const isAdmin = employee.isAdmin;
  const userStatus =
    isAdmin ? 'Admin'
    : schedule.activeBatch === employee.batch ? 'Working' : 'Floater';

  /* RULE-09/10/11: Use combined canBookNow() check + verify displayed date is tomorrow */
  const tomorrowStr = format(addDays(new Date(), 1), 'yyyy-MM-dd');
  const bookingWindow = canBookNow();
  const canBook = !isAdmin && bookingWindow.canBook && dateStr === tomorrowStr;

  const totalSeats = 50;
  const activeToday = bookings.filter(
    (b) => b.date === dateStr && b.status === 'ACTIVE',
  ).length;
  const capacityPct = Math.round((activeToday / totalSeats) * 100);

  const squadsOnSite =
    schedule.activeBatch === 'B1'
      ? ['Squad 1', 'Squad 2', 'Squad 3', 'Squad 4', 'Squad 5']
      : ['Squad 6', 'Squad 7', 'Squad 8', 'Squad 9', 'Squad 10'];
  const displaySquads = squadsOnSite.slice(0, 2);

  /* ── Legend items ── */
  const legendItems = [
    { label: 'Available', className: 'border-2 border-brand-400 bg-white' },
    { label: 'Yours / Selected', className: 'bg-brand-500' },
    { label: 'Taken', className: 'bg-gray-200' },
    { label: 'Buffer', className: 'bg-amber-100 border border-amber-400' },
  ];

  /* ── Handlers ── */
  const handleSeatClick = (seat: SeatWithStatus) => {
    if (!canBook || myBooking) return;
    setSelectedSeat(seat);
    setSuccessMsg('');
    setErrorMsg('');
  };

  const handleConfirm = () => {
    if (!selectedSeat) return;
    /* Runs the full 8-step validation inside BookingContext */
    const result = createBooking(
      employee.id,
      employee.batch || '',
      selectedSeat.seatNumber,
      dateStr,
    );

    if (result.allowed) {
      setSuccessMsg(
        `Seat ${selectedSeat.seatNumber} booked for ${format(dateObj, 'EEEE, d MMMM')}.`,
      );
      setErrorMsg('');
    } else {
      setErrorMsg(result.reason);
      setSuccessMsg('');
    }
    setSelectedSeat(null);
  };

  const handleRelease = () => {
    if (!myBooking) return;
    releaseBooking(myBooking.id);
    setSuccessMsg('Seat released. You can book another seat now.');
    setReleaseConfirm(false);
  };

  const navigateDate = (offset: number) => {
    const newDate =
      offset > 0
        ? addDays(dateObj, offset)
        : subDays(dateObj, Math.abs(offset));
    setParams({ date: format(newDate, 'yyyy-MM-dd') });
    setSelectedSeat(null);
    setSuccessMsg('');
  };

  return (
    <div className="max-w-content mx-auto px-6 py-6 pb-24">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-5 text-sm">
        <button
          onClick={() => navigate('/dashboard')}
          className="text-brand-600 hover:underline"
        >
          &larr; Dashboard
        </button>
        <span className="text-mid">/</span>
        <span className="text-dark font-medium">Select Seat</span>
      </div>

      <div className="flex gap-6">
        {/* ── Left Sidebar ── */}
        <div className="w-72 flex-shrink-0 space-y-4">
          {/* Date Picker Card */}
          <div className="bg-white rounded-lg border border-edge p-5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-mid mb-3">
              Selected Date
            </p>

            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => navigateDate(-1)}
                className="text-mid hover:text-dark text-lg px-1"
              >
                &lsaquo;
              </button>
              <div className="text-center">
                <p className="text-base font-bold text-dark">
                  {format(dateObj, 'EEE, d MMM')}
                </p>
                <p className="text-xs text-mid">
                  {format(dateObj, 'yyyy')}
                </p>
              </div>
              <button
                onClick={() => navigateDate(1)}
                className="text-mid hover:text-dark text-lg px-1"
              >
                &rsaquo;
              </button>
            </div>

            {/* Squads on Site */}
            <div className="border-t border-edge pt-4 mb-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-mid mb-2">
                Squads on Site
              </p>
              <div className="flex gap-2">
                {displaySquads.map((s) => (
                  <span
                    key={s}
                    className="text-xs font-medium border border-brand-300 text-brand-700 rounded px-2 py-0.5"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            {/* Capacity */}
            <div className="border-t border-edge pt-4 mb-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-mid">Current Capacity</span>
                <span className="text-xs font-bold text-dark">
                  {capacityPct}%
                </span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden mb-1">
                <div
                  className="h-full bg-green-500 rounded-full transition-all"
                  style={{ width: `${capacityPct}%` }}
                />
              </div>
              <p className="text-[11px] text-lite">
                {activeToday} of {totalSeats} desks booked
              </p>
            </div>

            {/* Amenities */}
            <div className="border-t border-edge pt-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-mid mb-2">
                Amenities
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-mid">
                  <svg
                    className="w-3.5 h-3.5 flex-shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <path d="M7 7h4v4H7z" />
                  </svg>
                  Kitchenette nearby
                </div>
                <div className="flex items-center gap-2 text-xs text-mid">
                  <svg
                    className="w-3.5 h-3.5 flex-shrink-0"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M8 12h8" />
                  </svg>
                  Printer Station 4B
                </div>
              </div>
            </div>
          </div>

          {/* Legend Card */}
          <div className="bg-white rounded-lg border border-edge p-5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-mid mb-3">
              Legend
            </p>
            <div className="space-y-2.5">
              {legendItems.map((item) => (
                <div key={item.label} className="flex items-center gap-2.5">
                  <div className={`w-5 h-5 rounded ${item.className}`} />
                  <span className="text-xs text-mid">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── Main Content ── */}
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold text-dark mb-1">
            4th Floor, Zone A
          </h1>
          <p className="text-sm text-mid mb-5">
            Select a desk for your squad rotation. Please maintain social
            distancing protocols where indicated.
          </p>

          {/* Admin / Floater Status Banner */}
          {isAdmin && (
            <div className="bg-emerald-50 border border-emerald-100 rounded-lg px-4 py-2.5 mb-4">
              <p className="text-sm text-emerald-700">
                Admin view &mdash; seat booking is not available for admin users.
              </p>
            </div>
          )}
          {userStatus === 'Floater' && !isAdmin && (
            <div className="bg-accent-50 border border-accent-100 rounded-lg px-4 py-2.5 mb-4">
              <p className="text-sm text-accent-600">
                You&rsquo;re floating on {schedule.activeBatch}&rsquo;s
                working day
              </p>
            </div>
          )}

          {/* Release flow */}
          {myBooking && !successMsg && (
            <div className="bg-white rounded-lg border border-edge p-4 mb-4">
              {!releaseConfirm ? (
                <div className="flex items-center justify-between">
                  <p className="text-sm text-dark">
                    You have{' '}
                    <span className="font-bold text-brand-600">
                      Seat {myBooking.seatNumber}
                    </span>{' '}
                    booked.
                  </p>
                  {canBook && (
                    <button
                      onClick={() => setReleaseConfirm(true)}
                      className="text-sm text-red-500 font-semibold hover:text-red-600 transition-colors"
                    >
                      Release Seat
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <p className="text-sm text-dark">
                    Are you sure? This will free your seat.
                  </p>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setReleaseConfirm(false)}
                      className="text-sm text-mid hover:text-dark transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleRelease}
                      className="text-sm text-white bg-red-500 hover:bg-red-600 rounded-md px-4 py-1.5 font-semibold transition-colors"
                    >
                      Yes, Release
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Success */}
          {successMsg && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-green-700 font-medium">
                {successMsg}
              </p>
            </div>
          )}

          {/* Error (validation blocked) */}
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-red-600 font-medium">{errorMsg}</p>
            </div>
          )}

          {/* Seat Grid */}
          <div className="bg-white rounded-lg border border-edge p-6">
            <div className="inline-grid grid-cols-10 gap-2">
              {seatStatuses.map((seat) => (
                <SeatCell
                  key={seat.seatNumber}
                  seatNumber={seat.seatNumber}
                  status={seat.status}
                  disabled={
                    !canBook || (!!myBooking && seat.status !== 'yours')
                  }
                  onClick={() => handleSeatClick(seat)}
                />
              ))}
            </div>
          </div>

          {!canBook && (
            <p className="text-xs text-lite mt-3 text-center">
              View only &mdash;{' '}
              {isAdmin
                ? 'admin cannot book seats.'
                : dateStr !== tomorrowStr
                  ? 'you can only book for tomorrow.'
                  : bookingWindow.reason || 'booking opens at 3:00 PM the day before.'}
            </p>
          )}
        </div>
      </div>

      {/* Sticky Confirmation Bar */}
      {selectedSeat && (
        <ConfirmationBar
          seatNumber={selectedSeat.seatNumber}
          onConfirm={handleConfirm}
          onCancel={() => setSelectedSeat(null)}
        />
      )}
    </div>
  );
}
