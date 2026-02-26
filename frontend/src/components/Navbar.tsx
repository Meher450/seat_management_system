import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

export default function Navbar() {
  const { employee, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isAdmin = location.pathname === '/admin';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white border-b border-edge">
      <div className="max-w-content mx-auto h-14 flex items-center px-6">
        {/* Brand */}
        <div
          className="flex items-center gap-2 cursor-pointer select-none"
          onClick={() => navigate(isAdmin ? '/admin' : '/dashboard')}
        >
          <svg className="w-6 h-6 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
          <span className="text-dark text-base font-semibold tracking-tight">
            {isAdmin ? 'Seat Booker Admin' : 'Seat Booking'}
          </span>
        </div>

        {/* Admin nav links */}
        {isAdmin && (
          <nav className="ml-8 flex items-center gap-1">
            <button
              onClick={() => navigate('/dashboard')}
              className="text-sm text-mid hover:text-dark px-3 py-1.5 rounded-md transition-colors"
            >
              Dashboard
            </button>
            <button className="text-sm text-brand-600 font-medium px-3 py-1.5 rounded-md">
              Bookings
            </button>
          </nav>
        )}

        <div className="ml-auto flex items-center gap-4">
          {employee && (
            <>
              {employee.isAdmin && !isAdmin && (
                <button
                  onClick={() => navigate('/admin')}
                  className="text-sm text-mid hover:text-brand-600 transition-colors"
                >
                  Admin
                </button>
              )}

              <span className="text-sm text-dark">
                {employee.name}{' '}
                <span className="text-mid">{employee.isAdmin ? 'Admin' : employee.batch}</span>
              </span>

              <button
                onClick={handleLogout}
                className="text-sm text-red-500 font-medium border border-red-200 rounded-lg px-3 py-1 hover:bg-red-50 transition-colors"
              >
                Logout
              </button>
            </>
          )}
        </div>
      </div>
      <div className="accent-line" />
    </header>
  );
}
