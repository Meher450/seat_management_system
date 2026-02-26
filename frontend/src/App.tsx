import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { BookingProvider } from './context/BookingContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import SeatMap from './pages/SeatMap';
import Admin from './pages/Admin';
import Navbar from './components/Navbar';

function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode; adminOnly?: boolean }) {
  const { employee } = useAuth();
  if (!employee) return <Navigate to="/login" replace />;
  if (adminOnly && !employee.isAdmin) return <Navigate to="/dashboard" replace />;
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-paper">{children}</main>
    </>
  );
}

function AppRoutes() {
  const { employee } = useAuth();
  return (
    <Routes>
      <Route
        path="/login"
        element={employee ? <Navigate to="/dashboard" replace /> : <Login />}
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/book"
        element={
          <ProtectedRoute>
            <SeatMap />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin"
        element={
          <ProtectedRoute adminOnly>
            <Admin />
          </ProtectedRoute>
        }
      />
      <Route
        path="*"
        element={
          <Navigate to={employee ? '/dashboard' : '/login'} replace />
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <BookingProvider>
          <AppRoutes />
        </BookingProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
