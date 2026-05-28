import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthProvider';

export function ProtectedRoute() {
  const { loading, token } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-ink-muted">
        A carregar sessão…
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/entrar" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
