import { Navigate, useLocation } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

export default function PrivateRoute({ children, role = 'admin' }) {
  const { isAdminAuthenticated, currentStudent } = useApp();
  const location = useLocation();

  if (role === 'admin' && !isAdminAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  if (role === 'student' && !currentStudent) {
    return <Navigate to="/student/auth" state={{ from: location }} replace />;
  }

  return children;
}
