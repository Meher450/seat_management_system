import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const [employeeId, setEmployeeId] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!employeeId.trim()) {
      setError('Please enter your Employee ID.');
      return;
    }
    const err = login(employeeId);
    if (err) {
      setError(err);
    } else {
      navigate('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="w-full max-w-sm px-4">
        {/* Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-brand-600 mb-4">
            <svg
              className="w-7 h-7 text-white"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-dark">Seat Booking</h1>
          <p className="text-sm text-mid mt-1">
            Internal workspace management
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-xl border border-edge shadow-card p-6">
          <form onSubmit={handleSubmit}>
            <label className="block text-sm font-medium text-dark mb-1.5">
              Employee ID
            </label>
            <input
              type="text"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              placeholder="e.g. E001"
              className="w-full border border-edge rounded-lg px-4 py-2.5 text-sm text-dark placeholder-lite focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none transition-all"
            />

            {error && (
              <p className="text-sm text-red-500 mt-2 flex items-center gap-1">
                <span className="inline-block w-1 h-1 rounded-full bg-red-500" />
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full mt-4 bg-brand-600 text-white text-sm font-semibold rounded-lg h-10 hover:bg-brand-700 transition-colors"
            >
              Sign In
            </button>
          </form>

          <div className="mt-4 pt-3 border-t border-edge">
            <p className="text-xs text-lite text-center">
              Use IDs{' '}
              <span className="text-mid font-medium">E001</span> &ndash;{' '}
              <span className="text-mid font-medium">E081</span> to sign in
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
