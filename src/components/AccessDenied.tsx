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
      <div className="max-w-md w-full bg-white dark:bg-[#181A1F] border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-[0_1px_5px_rgba(0,0,0,0.05)] p-8 text-center">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-red-50 dark:bg-brand-red/15 border border-red-100 dark:border-brand-red/20 text-brand-red flex items-center justify-center mb-4">
          <ShieldAlert size={28} />
        </div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-brand-red mb-1.5">
          403 Forbidden
        </p>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{title}</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">{message}</p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 rounded-xl transition-all"
          >
            <ArrowLeft size={15} /> Go Back
          </button>
          <button
            type="button"
            onClick={() => navigate(homePath, { replace: true })}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold bg-brand-red hover:bg-brand-red-hover text-white rounded-xl shadow-sm shadow-brand-red/20 transition-all active:scale-95"
          >
            <Home size={15} /> Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
