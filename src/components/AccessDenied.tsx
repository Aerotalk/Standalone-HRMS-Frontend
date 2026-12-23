import { ShieldAlert, ArrowLeft, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function getHomePathForUser(roles: string[] = [], permissions: string[] = []): string {
  if (roles.includes('ROLE_SUPER_ADMIN')) return '/superadmin/organizations';
  if (roles.includes('ROLE_COMPANY_ADMIN')) return '/companydashboard';
  if (roles.includes('ROLE_ORG_ADMIN')) return '/orgdashboard';

  const hasNonEmployeeRole = roles.some((r) => r !== 'ROLE_EMPLOYEE');
  const hasOperationalAdminPerm = permissions.some((p) =>
    ['user.view', 'role.view', 'audit.view', 'department.view', 'designation.view', 'hrms.payroll.view', 'hrms.leave.approve', 'hrms.attendance.manage', 'hrms.performance.manage'].includes(p)
  );
  if (hasNonEmployeeRole || hasOperationalAdminPerm) {
    return '/companydashboard';
  }
  if (roles.includes('ROLE_EMPLOYEE')) return '/employeedashboard';
  return '/companydashboard';
}

export default function AccessDenied({
  title = 'Access Denied',
  message = 'You do not have the required permissions to view or perform this action.',
}: {
  title?: string;
  message?: string;
}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const homePath = user ? getHomePathForUser(user.roles, user.effectivePermissions) : '/login';

  return (
    <div className="w-full min-h-[60vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/10 rounded-xl shadow-sm p-8 text-center">
        <div className="w-14 h-14 mx-auto rounded-full bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center mb-4">
          <ShieldAlert size={28} />
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-red-600 dark:text-red-400 mb-1">
          403 Forbidden
        </p>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{title}</h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed mb-6">{message}</p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 border border-gray-300 dark:border-white/15 rounded-md hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
          >
            <ArrowLeft size={15} /> Go Back
          </button>
          <button
            type="button"
            onClick={() => navigate(homePath, { replace: true })}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-primary text-white rounded-md hover:opacity-90 transition-opacity"
          >
            <Home size={15} /> Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
