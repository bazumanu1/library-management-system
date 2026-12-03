import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Wait until the authentication check is complete.
  if (loading) {
    return <p>Checking authentication...</p>;
  }

  // Redirect unauthenticated users to login.
  if (!user) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  // Support both nested routes and children.
  return children || <Outlet />;
}
