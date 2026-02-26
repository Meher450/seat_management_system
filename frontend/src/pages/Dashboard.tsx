import { useMemo } from 'react';
import { startOfWeek, addDays, subDays, format, isWeekend } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import DayCard from '../components/DayCard';
import { useAuth } from '../context/AuthContext';
import { useBookings } from '../context/BookingContext';
import { employees } from '../mock/users';
import { getScheduleForDate, canBookNow } from '../utils/schedule';

export default function Dashboard() {
  const { employee } = useAuth();
  const { bookings, getUserBookingForDate } = useBookings();
  const navigate = useNavigate();
  const today = new Date();
  const todayStr = format(today, 'yyyy-MM-dd');
  const thisMonday = startOfWeek(today, { weekStartsOn: 1 });
  const nextMonday = addDays(thisMonday, 7);

  const week1Days = Array.from({ length: 5 }, (_, i) =>
    addDays(thisMonday, i),
  );
  const week2Days = Array.from({ length: 5 }, (_, i) =>
    addDays(nextMonday, i),
  );

  const weekLabel = (monday: Date) => {
    const friday = addDays(monday, 4);
    return `${format(monday, 'MMM d')} - ${format(friday, 'MMM d')}`;
  };

  /* ── Sidebar data ── */
  const squadMembers = employee
    ? employees
        .filter((e) => e.squad === employee.squad && e.id !== employee.id)
        .slice(0, 4)
    : [];

  const tomorrow = format(addDays(today, 1), 'yyyy-MM-dd');
  const upcomingBooking = employee
    ? getUserBookingForDate(employee.id, tomorrow)
    : undefined;

  const monthStr = format(today, 'yyyy-MM');
  const monthBookings = employee
    ? bookings.filter(
        (b) =>
          b.employeeId === employee.id &&
          b.date.startsWith(monthStr) &&
          b.status === 'ACTIVE',
      ).length
    : 0;

  const avatarColors = [
    'bg-blue-500',
    'bg-rose-500',
    'bg-emerald-500',
    'bg-amber-500',
    'bg-purple-500',
  ];

  const getInitials = (name: string) => {
    const parts = name.split(' ');
    return (parts[0]?.[0] || '') + (parts[1]?.[0] || '');
  };

  /* ── Quick Stats ── */
  const todayBookings = bookings.filter((b) => b.date === todayStr);
  const activeTodayCount = todayBookings.filter((b) => b.status === 'ACTIVE').length;
  const releasedTodayCount = todayBookings.filter((b) => b.status === 'RELEASED').length;
  const todaySchedule = getScheduleForDate(today);
  const occupancyPct = Math.round((activeTodayCount / 50) * 100);

  /* ── Booking Window ── */
  const bookingStatus = canBookNow();
  const isAdmin = employee?.isAdmin ?? false;

  /* ── Recent Activity (last 10 bookings across all dates) ── */
  const recentActivity = useMemo(() => {
    const empMap = new Map(employees.map((e) => [e.id, e]));
    return bookings
      .slice()
      .reverse()
      .slice(0, 8)
      .map((b) => {
        const emp = empMap.get(b.employeeId);
        return {
          id: b.id,
          name: emp?.name || b.employeeId,
          squad: emp?.squad || '-',
          seat: b.seatNumber,
          date: b.date,
          status: b.status,
          category: b.category,
        };
      });
  }, [bookings]);

  /* ── Seat Popularity (top 5 most-booked seats) ── */
  const seatPopularity = useMemo(() => {
    const counts = new Map<number, number>();
    bookings
      .filter((b) => b.status === 'ACTIVE')
      .forEach((b) => counts.set(b.seatNumber, (counts.get(b.seatNumber) || 0) + 1));
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([seat, count]) => ({ seat, count }));
  }, [bookings]);
  const maxSeatCount = seatPopularity.length > 0 ? seatPopularity[0].count : 1;

  /* ── Working days remaining this month ── */
  const workingDaysLeft = useMemo(() => {
    let count = 0;
    const d = new Date(today);
    d.setDate(d.getDate() + 1);
    const endOfMonth = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    while (d <= endOfMonth) {
      if (!isWeekend(d)) count++;
      d.setDate(d.getDate() + 1);
    }
    return count;
  }, []);

  /* ── Last 5 working days occupancy for mini chart ── */
  const occupancyHistory = useMemo(() => {
    const days: { label: string; pct: number }[] = [];
    let d = new Date(today);
    while (days.length < 5) {
      if (!isWeekend(d)) {
        const ds = format(d, 'yyyy-MM-dd');
        const count = bookings.filter(
          (b) => b.date === ds && b.status === 'ACTIVE',
        ).length;
        days.unshift({ label: format(d, 'EEE'), pct: Math.round((count / 50) * 100) });
      }
      d = subDays(d, 1);
    }
    return days;
  }, [bookings]);

  return (
    <div className="max-w-content mx-auto px-6 py-6">
      {/* ── Quick Stats Row ── */}
      <div className="grid grid-cols-4 gap-5 mb-6">
        <div className="bg-white rounded-xl border border-edge p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center">
              <svg className="w-6 h-6 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-mid mb-0.5">Seats Occupied</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-dark">{activeTodayCount}</span>
                <span className="text-sm text-mid">/50</span>
              </div>
            </div>
          </div>
          <div className="mt-3 w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div className="h-full bg-brand-500 rounded-full transition-all" style={{ width: `${occupancyPct}%` }} />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-edge p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 flex items-center justify-center">
              <svg className="w-6 h-6 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-mid mb-0.5">Occupancy</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-dark">{occupancyPct}%</span>
                <span className="text-sm text-mid">today</span>
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-mid">{50 - activeTodayCount} seats available</p>
        </div>

        <div className="bg-white rounded-xl border border-edge p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center">
              <svg className="w-6 h-6 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-mid mb-0.5">Active Batch</p>
              <span className="text-2xl font-bold text-dark">
                {todaySchedule.isWeekend ? 'Off' : todaySchedule.activeBatch}
              </span>
            </div>
          </div>
          <p className="mt-3 text-xs text-mid">
            {todaySchedule.isWeekend ? 'Weekend' : `${todaySchedule.activeBatch === 'B1' ? 'Squads 1-5' : 'Squads 6-10'} on-site`}
          </p>
        </div>

        <div className="bg-white rounded-xl border border-edge p-5">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center">
              <svg className="w-6 h-6 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-mid mb-0.5">Released</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-dark">{releasedTodayCount}</span>
                <span className="text-sm text-mid">today</span>
              </div>
            </div>
          </div>
          <p className="mt-3 text-xs text-mid">{activeTodayCount + releasedTodayCount} total bookings made</p>
        </div>
      </div>

      <div className="flex gap-6">
        {/* ── Left: Main Content ── */}
        <div className="flex-1 min-w-0">
          {/* Schedule Header */}
          <div className="bg-white rounded-xl border border-edge p-6 mb-5">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-xl font-bold text-dark">My Schedule</h1>
                <p className="text-sm text-mid mt-0.5">
                  Two-week rotating squad schedule &bull;{' '}
                  {employee?.squad || 'Squad'}
                </p>
              </div>
              <div className="flex items-center gap-5">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-brand-500" />
                  <span className="text-xs text-mid">Working Day</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-accent-500" />
                  <span className="text-xs text-mid">Floater Day</span>
                </div>
              </div>
            </div>
          </div>

          {/* Current Week */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-dark">Current Week</h2>
                <span className="text-[10px] font-semibold bg-green-100 text-green-700 rounded px-2 py-0.5">
                  Active
                </span>
              </div>
              <span className="text-xs text-mid">
                {weekLabel(thisMonday)}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-3">
              {week1Days.map((d) => (
                <DayCard key={d.toISOString()} date={d} />
              ))}
            </div>
          </div>

          {/* Next Week */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-dark">Next Week</h2>
              <span className="text-xs text-mid">
                {weekLabel(nextMonday)}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-3">
              {week2Days.map((d) => (
                <DayCard key={d.toISOString()} date={d} />
              ))}
            </div>
          </div>

          {/* ── Insights Row: Occupancy Chart + Popular Seats ── */}
          <div className="grid grid-cols-2 gap-5 mb-5">
            {/* Occupancy Trend */}
            <div className="bg-white rounded-xl border border-edge p-6">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-dark mb-5">
                Occupancy Trend
              </h3>
              <div className="flex items-end gap-4 h-36">
                {occupancyHistory.map((day, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
                    <span className="text-[11px] font-bold text-dark">{day.pct}%</span>
                    <div className="w-full bg-gray-100 rounded-sm overflow-hidden relative" style={{ height: '100px' }}>
                      <div
                        className="absolute bottom-0 left-0 right-0 bg-brand-400 rounded-t-sm transition-all"
                        style={{ height: `${Math.max(day.pct, 3)}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-mid font-medium">{day.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Popular Seats */}
            <div className="bg-white rounded-xl border border-edge p-6">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-dark mb-5">
                Most Booked Seats
              </h3>
              {seatPopularity.length === 0 ? (
                <p className="text-xs text-lite italic">No data yet</p>
              ) : (
                <div className="space-y-4">
                  {seatPopularity.map((s, i) => (
                    <div key={s.seat} className="flex items-center gap-3">
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white ${
                        i === 0 ? 'bg-amber-500' : i === 1 ? 'bg-gray-400' : i === 2 ? 'bg-amber-700' : 'bg-gray-300'
                      }`}>
                        {i + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm font-medium text-dark">Seat {s.seat}</span>
                          <span className="text-xs text-mid">{s.count} booking{s.count > 1 ? 's' : ''}</span>
                        </div>
                        <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-accent-400 rounded-full"
                            style={{ width: `${(s.count / maxSeatCount) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Recent Activity Table ── */}
          <div className="bg-white rounded-xl border border-edge overflow-hidden">
            <div className="px-6 py-4 border-b border-edge">
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-dark">
                Recent Activity
              </h3>
            </div>
            {recentActivity.length === 0 ? (
              <div className="px-6 py-10 text-center">
                <p className="text-sm text-lite italic">No bookings recorded yet</p>
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-edge">
                    <th className="text-left text-[10px] font-bold uppercase tracking-wider text-mid py-3 px-6">Employee</th>
                    <th className="text-left text-[10px] font-bold uppercase tracking-wider text-mid py-3 px-6">Squad</th>
                    <th className="text-left text-[10px] font-bold uppercase tracking-wider text-mid py-3 px-6">Seat</th>
                    <th className="text-left text-[10px] font-bold uppercase tracking-wider text-mid py-3 px-6">Type</th>
                    <th className="text-left text-[10px] font-bold uppercase tracking-wider text-mid py-3 px-6">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentActivity.map((a, i) => (
                    <tr key={a.id} className={`border-b border-edge last:border-b-0 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                      <td className="py-3 px-6 text-dark font-medium">{a.name}</td>
                      <td className="py-3 px-6 text-mid">{a.squad}</td>
                      <td className="py-3 px-6 text-dark font-medium">{a.seat}</td>
                      <td className="py-3 px-6">
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded ${
                          a.category === 'FLOATER' ? 'bg-accent-50 text-accent-600'
                          : a.category === 'BUFFER' ? 'bg-amber-50 text-amber-600'
                          : 'bg-brand-50 text-brand-600'
                        }`}>
                          {a.category}
                        </span>
                      </td>
                      <td className="py-3 px-6">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${a.status === 'ACTIVE' ? 'text-green-600' : 'text-red-500'}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${a.status === 'ACTIVE' ? 'bg-green-500' : 'bg-red-400'}`} />
                          {a.status === 'ACTIVE' ? 'Active' : 'Released'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* ── Right: Sidebar ── */}
        <div className="w-80 flex-shrink-0 space-y-5">
          {/* Quick Book CTA */}
          {!isAdmin && (
            <div className="bg-gradient-to-br from-brand-500 to-brand-700 rounded-xl p-6 text-white">
              <h3 className="text-base font-bold mb-1">Book Tomorrow&rsquo;s Seat</h3>
              <p className="text-sm text-white/80 mb-4">
                {format(addDays(today, 1), 'EEEE, MMM d')}
              </p>
              {bookingStatus.canBook ? (
                <button
                  onClick={() => navigate(`/book?date=${tomorrow}`)}
                  className="w-full bg-white text-brand-600 text-sm font-bold rounded-lg py-2.5 hover:bg-brand-50 transition-colors"
                >
                  Select Seat &rarr;
                </button>
              ) : (
                <div className="bg-white/15 rounded-lg px-4 py-3 text-center">
                  <p className="text-sm text-white/90 font-medium">{bookingStatus.reason}</p>
                </div>
              )}
            </div>
          )}

          {/* My Summary */}
          <div className="bg-white rounded-xl border border-edge p-6">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-dark mb-5">
              My Summary
            </h3>

            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-mid">Monthly Usage</span>
              <span className="text-sm font-bold text-brand-600">
                {monthBookings}/15 days
              </span>
            </div>
            <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden mb-5">
              <div
                className="h-full bg-brand-500 rounded-full transition-all"
                style={{
                  width: `${Math.min((monthBookings / 15) * 100, 100)}%`,
                }}
              />
            </div>

            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-mid">Working Days Left</span>
              <span className="text-sm font-bold text-dark">
                {workingDaysLeft}
              </span>
            </div>
            <p className="text-xs text-lite mb-5">in {format(today, 'MMMM')}</p>

            <div className="border-t border-edge pt-5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm text-mid">Upcoming</span>
                {upcomingBooking && (
                  <span className="text-xs font-semibold text-green-600">
                    Confirmed
                  </span>
                )}
              </div>
              {upcomingBooking ? (
                <p className="text-sm text-dark font-medium">
                  {format(addDays(today, 1), 'EEE, MMM d')} &bull; Seat{' '}
                  {upcomingBooking.seatNumber}
                </p>
              ) : (
                <p className="text-sm text-lite italic">
                  No upcoming booking
                </p>
              )}
            </div>
          </div>

          {/* Team Status */}
          <div className="bg-white rounded-xl border border-edge p-6">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-dark mb-5">
              Team Status &bull; Today
            </h3>

            <div className="space-y-4">
              {squadMembers.map((member, idx) => {
                const memberBooking = getUserBookingForDate(
                  member.id,
                  todayStr,
                );
                const memberStatus = todaySchedule.isWeekend
                  ? 'Off'
                  : todaySchedule.activeBatch === member.batch
                    ? 'Working'
                    : 'Remote';

                return (
                  <div key={member.id} className="flex items-center gap-3">
                    <div
                      className={`w-9 h-9 rounded-full ${avatarColors[idx % avatarColors.length]} flex items-center justify-center flex-shrink-0`}
                    >
                      <span className="text-white text-[11px] font-bold">
                        {getInitials(member.name)}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-dark truncate">
                        {member.name.split(' ')[0]}{' '}
                        {member.name.split(' ')[1]?.[0]}.
                      </p>
                      <p className="text-xs text-mid">
                        {memberBooking
                          ? `Seat ${memberBooking.seatNumber} \u2022 Working`
                          : memberStatus}
                      </p>
                    </div>
                    {memberBooking && (
                      <div className="w-2.5 h-2.5 rounded-full bg-green-400 flex-shrink-0" title="On-site" />
                    )}
                  </div>
                );
              })}
            </div>

            {squadMembers.length > 0 && (
              <div className="mt-5 pt-4 border-t border-edge">
                <p className="text-[11px] font-bold uppercase tracking-wider text-mid mb-3">
                  All {employee?.squad} Members
                </p>
                <div className="space-y-2">
                  {employees
                    .filter((e) => e.squad === employee?.squad && e.id !== employee?.id)
                    .map((m) => (
                      <div key={m.id} className="flex items-center justify-between">
                        <p className="text-xs text-mid">{m.name}</p>
                        <span className="text-[10px] text-lite">{m.id}</span>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>

          {/* Office Info */}
          <div className="bg-white rounded-xl border border-edge p-6">
            <h3 className="text-[11px] font-bold uppercase tracking-wider text-dark mb-5">
              Office Info
            </h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <svg className="w-4.5 h-4.5 text-mid mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-dark">4th Floor, Zone A</p>
                  <p className="text-xs text-mid">Building Tower 2</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <svg className="w-4.5 h-4.5 text-mid mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-dark">Booking Window</p>
                  <p className="text-xs text-mid">Opens daily at 3:00 PM</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <svg className="w-4.5 h-4.5 text-mid mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <path d="M7 7h4v4H7z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-dark">Amenities Nearby</p>
                  <p className="text-xs text-mid">Kitchenette &bull; Printer 4B &bull; Meeting Rm 4.1</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <svg className="w-4.5 h-4.5 text-mid mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <div>
                  <p className="text-sm font-medium text-dark">Facilities Desk</p>
                  <p className="text-xs text-mid">Ext. 4200 &bull; facilities@company.com</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
