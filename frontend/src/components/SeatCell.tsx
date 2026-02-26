import type { SeatVisualStatus } from '../utils/seats';

interface SeatCellProps {
  seatNumber: number;
  status: SeatVisualStatus;
  onClick?: () => void;
  disabled?: boolean;
}

const statusStyles: Record<SeatVisualStatus, string> = {
  available:
    'bg-white border-2 border-brand-400 text-brand-600 cursor-pointer hover:bg-brand-50',
  yours:
    'bg-brand-500 text-white border-2 border-brand-600',
  taken:
    'bg-gray-100 border border-gray-200 text-gray-400 cursor-not-allowed',
  buffer:
    'bg-amber-50 border-2 border-amber-400 text-amber-700 cursor-pointer hover:bg-amber-100',
  'buffer-taken':
    'bg-gray-100 border border-gray-200 text-gray-400 cursor-not-allowed',
  floater:
    'bg-brand-50 border-2 border-brand-300 text-brand-600 cursor-pointer hover:bg-brand-100',
  'temp-buffer':
    'bg-orange-50 border-2 border-orange-400 text-orange-700 cursor-pointer hover:bg-orange-100',
  unavailable:
    'bg-gray-50 border border-gray-200 text-gray-300 cursor-not-allowed',
};

export default function SeatCell({
  seatNumber,
  status,
  onClick,
  disabled,
}: SeatCellProps) {
  const isClickable =
    !disabled &&
    ['available', 'buffer', 'floater', 'temp-buffer'].includes(status);

  return (
    <button
      onClick={isClickable ? onClick : undefined}
      disabled={!isClickable}
      className={`w-11 h-11 rounded-lg text-sm font-semibold flex items-center justify-center seat-btn ${
        statusStyles[status]
      } ${disabled && status !== 'yours' ? 'opacity-40 cursor-not-allowed' : ''}`}
    >
      {seatNumber}
    </button>
  );
}
