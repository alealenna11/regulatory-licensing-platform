
import { Navigate, Outlet } from 'react-router-dom';

type UserRole = 'OPERATOR' | 'OFFICER' | 'ADMIN';

interface ProtectedRouteProps {
  allowedRoles: UserRole[];
}

const ProtectedRoute = ({ allowedRoles }: ProtectedRouteProps) => {
  const token = localStorage.getItem('token');
  const storedUser = localStorage.getItem('user');

  if (!token || !storedUser) {
    return <Navigate to="/login" replace />;
  }

  let user: { role?: UserRole };

  try {
    user = JSON.parse(storedUser);
  } catch {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return <Navigate to="/login" replace />;
  }

  if (!user.role || !allowedRoles.includes(user.role)) {
    if (user.role === 'OPERATOR') {
      return <Navigate to="/applications" replace />;
    }

    if (user.role === 'OFFICER') {
      return <Navigate to="/review-queue" replace />;
    }

    if (user.role === 'ADMIN') {
      return <Navigate to="/dashboard" replace />;
    }

    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
