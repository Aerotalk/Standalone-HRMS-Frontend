import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import FunkyLoader from './ui/FunkyLoader';
import AccessDenied, { getHomePathForUser } from './AccessDenied';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
  requiredPermission?: string;
  blockEmployeeOnly?: boolean;
}

export default function ProtectedRoute({
  children,
  allowedRoles,
  requiredPermission,
  blockEmployeeOnly = false,
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { can, hasRole } = usePermissions();
  const location = useLocation();

  if (isLoading) {
    return <FunkyLoader />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const homePath = user ? getHomePathForUser(user.roles, user.effectivePermissions) : '/login';

  if (blockEmployeeOnly && user) {
    const isEmployeeOnly = homePath === '/employeedashboard';
    if (isEmployeeOnly) {
      return <AccessDenied title="Restricted Area" message="This administrative portal is only accessible to authorized HR, Finance, Compliance, or Admin users." />;
    }
  }

  if (allowedRoles && allowedRoles.length > 0) {
    const hasAllowedRole = allowedRoles.some(role => hasRole(role));
    if (!hasAllowedRole) {
      return <Navigate to={homePath} replace />;
    }
  }

  if (requiredPermission && !can(requiredPermission)) {
    return <AccessDenied />;
  }

  return <>{children}</>;
}
