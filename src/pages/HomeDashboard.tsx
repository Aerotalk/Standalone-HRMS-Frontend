import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  CalendarClock,
  Receipt,
  IndianRupee,
  TrendingUp,
  ShieldCheck,
  Building2,
  ArrowRight,
  FileText,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import { api } from '../lib/api';
import { formatCurrency } from '../lib/currency';

export default function HomeDashboard({ basePath }: { basePath: string }) {
  const { user } = useAuth();
  const { can } = usePermissions();
  const [stats, setStats] = useState<{
    employeeCount: number | null;
    presentToday: number | null;
    pendingLeaves: number | null;
    payrollCost: number | null;
    activeCycles: number | null;
  }>({
    employeeCount: null,
    presentToday: null,
    pendingLeaves: null,
    payrollCost: null,
    activeCycles: null,
  });

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      const next = {
        employeeCount: null as number | null,
        presentToday: null as number | null,
        pendingLeaves: null as number | null,
        payrollCost: null as number | null,
        activeCycles: null as number | null,
      };
      const tasks: Promise<void>[] = [];

      if (can('employee.view')) {
        tasks.push(
          api.get('/admin/employees').then((res) => {
            if (Array.isArray(res)) next.employeeCount = res.length;
          }).catch(() => {})
        );
      }
      if (can('hrms.attendance.view')) {
        tasks.push(
          api.get('/hrms/attendance/dashboard/kpis').then((res) => {
            next.presentToday = res?.present ?? 0;
            next.pendingLeaves = res?.pendingRequests ?? 0;
          }).catch(() => {})
        );
      }
      if (can('hrms.payroll.view')) {
        tasks.push(
          api.get('/hrms/payroll/dashboard-stats').then((res) => {
            next.payrollCost = Number(res?.totalPayrollCost ?? 0);
          }).catch(() => {})
        );
      }
      if (can('hrms.performance.view')) {
        tasks.push(
          api.get('/hrms/performance/dashboard/kpis').then((res) => {
            next.activeCycles = res?.activeCycles ?? 0;
          }).catch(() => {})
        );
      }

      await Promise.all(tasks);
      if (!cancelled) setStats(next);
    };
    load();
    return () => { cancelled = true; };
  }, []);

  const quickActions = [
    {
      title: 'Employee Directory',
      desc: 'View and manage employee profiles, onboarding & org structure',
      path: `${basePath}/employees`,
      icon: Users,
      show: can('employee.view') && basePath !== '/employeedashboard',
    },
    {
      title: 'Attendance & Leave',
      desc: 'Track daily check-ins, leave requests, balances, and holidays',
      path: `${basePath}/hrms/workforce`,
      icon: CalendarClock,
      show: can('hrms.attendance.view'),
    },
    {
      title: 'Payroll Processing',
      desc: 'Run monthly payroll, verify variances, and disburse salaries',
      path: `${basePath}/hrms/payroll`,
      icon: IndianRupee,
      show: can('hrms.payroll.view') && basePath !== '/employeedashboard',
    },
    {
      title: 'My Payslips',
      desc: 'View monthly salary breakdown and download PDF payslips',
      path: `${basePath}/hrms/my-payslips`,
      icon: FileText,
      show: basePath === '/employeedashboard',
    },
    {
      title: 'Expense Claims',
      desc: 'Submit reimbursements, review claims, and manage advances',
      path: `${basePath}/hrms/expense-claims`,
      icon: Receipt,
      show: can('hrms.expense_claims.view'),
    },
    {
      title: 'Performance Management',
      desc: 'Manage appraisal cycles, goals, KRAs, and reviews',
      path: `${basePath}/hrms/performance`,
      icon: TrendingUp,
      show: can('hrms.performance.view'),
    },
    {
      title: 'Users & Access',
      desc: 'Provision user accounts, assign roles, and configure status',
      path: `${basePath}/users`,
      icon: UserCheck,
      show: can('user.view') && basePath !== '/employeedashboard',
    },
    {
      title: 'Compliance Audit Logs',
      desc: 'Inspect tamper-evident security logs and export CSV reports',
      path: `${basePath}/audit-logs`,
      icon: ShieldCheck,
      show: can('audit.view') && basePath !== '/employeedashboard',
    },
    {
      title: 'Company Profile',
      desc: 'Review organization branding, legal entities, and settings',
      path: `${basePath}/account`,
      icon: Building2,
      show: (can('company.view') || can('org.view')) && basePath !== '/employeedashboard',
    },
  ].filter((a) => a.show);

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/10 rounded-xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-1">
            {user?.companyName || user?.organizationName || 'HRMS Workspace'}
          </p>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
            Welcome back, {user?.username || 'User'}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Here is an overview of your authorized HRMS modules and pending actions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(user?.roles || []).map((role) => (
            <span
              key={role}
              className="px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary dark:text-secondary"
            >
              {role.replace(/^ROLE_/, '').replace(/_/g, ' ')}
            </span>
          ))}
        </div>
      </div>

      {/* Live Summary KPIs (only shown for permitted modules) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.employeeCount !== null && basePath !== '/employeedashboard' && (
          <div className="bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/10 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Employees in Scope</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stats.employeeCount}</p>
          </div>
        )}
        {stats.presentToday !== null && (
          <div className="bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/10 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Present Today</p>
            <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{stats.presentToday}</p>
          </div>
        )}
        {stats.pendingLeaves !== null && (
          <div className="bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/10 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Pending Leave Requests</p>
            <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">{stats.pendingLeaves}</p>
          </div>
        )}
        {stats.payrollCost !== null && basePath !== '/employeedashboard' && (
          <div className="bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/10 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Processed Payroll Total</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{formatCurrency(stats.payrollCost)}</p>
          </div>
        )}
        {stats.activeCycles !== null && (
          <div className="bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/10 rounded-xl p-5 shadow-sm">
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Active Appraisal Cycles</p>
            <p className="text-2xl font-bold text-primary mt-1">{stats.activeCycles}</p>
          </div>
        )}
      </div>

      {/* Quick Launch Cards */}
      <div>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">
          Your Modules
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((card) => (
            <Link
              key={card.path}
              to={card.path}
              className="group bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/10 rounded-xl p-5 shadow-sm hover:border-primary/50 hover:shadow-md transition-all flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-3">
                  <card.icon size={20} />
                </div>
                <h3 className="text-base font-semibold text-gray-900 dark:text-white group-hover:text-primary transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                  {card.desc}
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                Open <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
