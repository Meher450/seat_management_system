interface ConfirmationBarProps {
  seatNumber: number;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmationBar({
  seatNumber,
  onConfirm,
  onCancel,
}: ConfirmationBarProps) {
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-edge shadow-bar z-50">
      <div className="max-w-content mx-auto h-16 flex items-center justify-between px-6">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-mid">
            Selection
          </p>
          <p className="text-sm font-bold text-dark">
            Book Seat {seatNumber}?
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onCancel}
            className="text-sm text-mid hover:text-dark transition-colors px-3 py-1.5"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="bg-brand-600 text-white text-sm font-semibold rounded-lg px-6 py-2 hover:bg-brand-700 transition-colors flex items-center gap-1.5"
          >
            Confirm <span>✓</span>
          </button>
        </div>
      </div>
    </div>
  );
}
