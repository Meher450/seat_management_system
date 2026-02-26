import { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { useBookings } from '../context/BookingContext';
import { employees } from '../mock/users';
import { seats } from '../mock/seats';

export default function Admin() {
  const { bookings } = useBookings();
  const [dateFilter, setDateFilter] = useState('');
  const [batchFilter, setBatchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [squadFilter, setSquadFilter] = useState('');

  const employeeMap = new Map(employees.map((e) => [e.id, e]));
  const seatMap = new Map(seats.map((s) => [s.seatNumber, s]));

  const filtered = bookings.filter((b) => {
    if (dateFilter && b.date !== dateFilter) return false;
    if (statusFilter && b.status !== statusFilter) return false;
    const emp = employeeMap.get(b.employeeId);
    if (batchFilter && emp?.batch !== batchFilter) return false;
    if (squadFilter && emp?.squad !== squadFilter) return false;
    return true;
  });

  /* ── Stats ── */
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const totalBookings = bookings.length;
  const activeToday = bookings.filter(
    (b) => b.date === todayStr && b.status === 'ACTIVE',
  ).length;
  const released = bookings.filter(
    (b) => b.date === todayStr && b.status === 'RELEASED',
  ).length;
  const utilization = Math.round((activeToday / 50) * 100);

  /* ── Export CSV ── */
  const handleExportCSV = () => {
    const header = 'Date,Employee Name,Squad,Batch,Seat No,Seat Type,Category,Status';
    const rows = filtered.map((b) => {
      const emp = employeeMap.get(b.employeeId);
      const seat = seatMap.get(b.seatNumber);
      return [
        b.date,
        emp?.name || b.employeeId,
        emp?.squad || '-',
        emp?.batch || '-',
        b.seatNumber,
        seat?.type || '-',
        b.category,
        b.status,
      ].join(',');
    });
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bookings_${todayStr}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const allSquads = useMemo(
    () => [...new Set(employees.map((e) => e.squad))].sort(),
    [],
  );

  return (
    <div className="max-w-content mx-auto px-6 py-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-dark">All Bookings</h1>
          <p className="text-sm text-mid mt-0.5">
            Monitor and manage employee seat reservations across all squads.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="text-sm text-mid border border-edge rounded-lg px-4 py-2 hover:bg-gray-50 transition-colors flex items-center gap-1.5"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />
            </svg>
            Export CSV
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-edge p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-mid mb-1">
            Total Bookings
          </p>
          <span className="text-2xl font-bold text-dark">{totalBookings}</span>
        </div>
        <div className="bg-white rounded-lg border border-edge p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-mid mb-1">
            Active Today
          </p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-dark">{activeToday}</span>
            <span className="text-xs text-mid">of 50 seats</span>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-edge p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-mid mb-1">
            Released
          </p>
          <div className="flex items-baseline gap-1">
            <span className="text-2xl font-bold text-dark">{released}</span>
            <span className="text-xs text-red-500">Today</span>
          </div>
        </div>
        <div className="bg-white rounded-lg border border-edge p-4">
          <p className="text-[10px] font-bold uppercase tracking-wider text-mid mb-1">
            Utilization Rate
          </p>
          <div className="flex items-center gap-3">
            <span className="text-2xl font-bold text-dark">
              {utilization}%
            </span>
            <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full"
                style={{ width: `${utilization}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-edge p-4 mb-6">
        <div className="flex gap-4 flex-wrap items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-mid mb-1">
              Date
            </p>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="border border-edge rounded-lg px-3 py-1.5 text-sm text-dark focus:border-brand-500 focus:ring-1 focus:ring-brand-100 focus:outline-none transition-all w-52"
            />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-mid mb-1">
              Batch
            </p>
            <select
              value={batchFilter}
              onChange={(e) => setBatchFilter(e.target.value)}
              className="border border-edge rounded-lg px-3 py-1.5 text-sm text-dark bg-white focus:border-brand-500 focus:ring-1 focus:ring-brand-100 focus:outline-none transition-all"
            >
              <option value="">All Batches</option>
              <option value="B1">B1</option>
              <option value="B2">B2</option>
            </select>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-mid mb-1">
              Status
            </p>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-edge rounded-lg px-3 py-1.5 text-sm text-dark bg-white focus:border-brand-500 focus:ring-1 focus:ring-brand-100 focus:outline-none transition-all"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="RELEASED">Released</option>
            </select>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-mid mb-1">
              Squad
            </p>
            <select
              value={squadFilter}
              onChange={(e) => setSquadFilter(e.target.value)}
              className="border border-edge rounded-lg px-3 py-1.5 text-sm text-dark bg-white focus:border-brand-500 focus:ring-1 focus:ring-brand-100 focus:outline-none transition-all"
            >
              <option value="">All Squads</option>
              {allSquads.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-edge overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-edge bg-gray-50">
              <th className="text-left text-[10px] font-bold uppercase tracking-wider text-mid py-3 px-5">
                Date
              </th>
              <th className="text-left text-[10px] font-bold uppercase tracking-wider text-mid py-3 px-5">
                Employee Name
              </th>
              <th className="text-left text-[10px] font-bold uppercase tracking-wider text-mid py-3 px-5">
                Squad
              </th>
              <th className="text-left text-[10px] font-bold uppercase tracking-wider text-mid py-3 px-5">
                Batch
              </th>
              <th className="text-left text-[10px] font-bold uppercase tracking-wider text-mid py-3 px-5">
                Seat No.
              </th>
              <th className="text-left text-[10px] font-bold uppercase tracking-wider text-mid py-3 px-5">
                Seat Type
              </th>
              <th className="text-left text-[10px] font-bold uppercase tracking-wider text-mid py-3 px-5">
                Category
              </th>
              <th className="text-left text-[10px] font-bold uppercase tracking-wider text-mid py-3 px-5">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="text-center text-sm text-lite py-16"
                >
                  No bookings found.
                </td>
              </tr>
            ) : (
              filtered.map((b, i) => {
                const emp = employeeMap.get(b.employeeId);
                const seat = seatMap.get(b.seatNumber);
                return (
                  <tr
                    key={b.id}
                    className={`border-b border-edge ${
                      i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
                    } hover:bg-blue-50/30 transition-colors`}
                  >
                    <td className="py-3 px-5 text-mid">{b.date}</td>
                    <td className="py-3 px-5 text-dark font-medium">
                      {emp?.name || b.employeeId}
                    </td>
                    <td className="py-3 px-5 text-mid">
                      {emp?.squad || '-'}
                    </td>
                    <td className="py-3 px-5">
                      <span
                        className={`text-xs font-semibold ${
                          emp?.batch === 'B1'
                            ? 'text-brand-700'
                            : 'text-accent-600'
                        }`}
                      >
                        {emp?.batch || '-'}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-dark">{b.seatNumber}</td>
                    <td className="py-3 px-5 text-mid">
                      {seat?.type || '-'}
                    </td>
                    <td className="py-3 px-5 text-mid">{b.category}</td>
                    <td className="py-3 px-5">
                      <span
                        className={`text-xs font-semibold ${
                          b.status === 'ACTIVE'
                            ? 'text-green-600'
                            : 'text-red-500'
                        }`}
                      >
                        {b.status === 'ACTIVE' ? 'Active' : 'Released'}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
