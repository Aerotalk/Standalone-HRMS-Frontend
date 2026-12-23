import { usePermissions } from '../hooks/usePermissions';
import AccessDenied from './AccessDenied';

interface PermissionGateProps {
  children: React.ReactNode;
  permission?: string;
  anyPermissions?: string[];
  role?: string;
  fallback?: React.ReactNode;
  showDenied?: boolean;
}

export default function PermissionGate({
  children,
  permission,
  anyPermissions,
  role,
  fallback = null,
  showDenied = false,
}: PermissionGateProps) {
  const { can, hasRole } = usePermissions();

  let hasAccess = true;

  if (permission && !can(permission)) {
    hasAccess = false;
  }

  if (anyPermissions && anyPermissions.length > 0 && !anyPermissions.some((p) => can(p))) {
    hasAccess = false;
  }

  if (role && !hasRole(role)) {
    hasAccess = false;
  }

  if (!hasAccess) {
    if (fallback !== null) {
      return <>{fallback}</>;
    }
    return showDenied ? <AccessDenied /> : null;
  }

  return <>{children}</>;
}
