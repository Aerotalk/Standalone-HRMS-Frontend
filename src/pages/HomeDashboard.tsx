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
  Clock,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import { api } from '../lib/api';
import { formatCurrency } from '../lib/currency';

export default function HomeDashboard({ basePath }: { basePath: string }) {
  const { user } = useAuth();
  const { can } = usePermissions();
  const [loading, setLoading] = useState(true);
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
      setLoading(true);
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
      if (!cancelled) {
        setStats(next);
        setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const kpiCards = [
    stats.employeeCount !== null && basePath !== '/employeedashboard'
      ? {
          title: 'Active Workforce',
          value: stats.employeeCount,
          subtitle: 'Employees in your scope',
          badge: 'Directory',
          badgeClass: 'bg-blue-50 text-blue-700 border-blue-200/80',
          icon: Users,
          iconBg: 'bg-blue-50/80 text-blue-600',
        }
      : null,
    stats.presentToday !== null
      ? {
          title: 'Present Today',
          value: stats.presentToday,
          subtitle: 'Checked-in attendance count',
          badge: 'Live',
          badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200/70',
          icon: UserCheck,
          iconBg: 'bg-emerald-50/80 text-emerald-600',
        }
      : null,
    stats.pendingLeaves !== null
      ? {
          title: 'Pending Leaves',
          value: stats.pendingLeaves,
          subtitle: 'Requests awaiting action',
          badge: stats.pendingLeaves > 0 ? 'Action' : 'Clear',
          badgeClass:
            stats.pendingLeaves > 0
              ? 'bg-amber-50 text-amber-800 border-amber-200/70'
              : 'bg-slate-100 text-slate-600 border-slate-200/80',
          icon: Clock,
          iconBg: 'bg-amber-50/80 text-amber-600',
        }
      : null,
    stats.payrollCost !== null && basePath !== '/employeedashboard'
      ? {
          title: 'Processed Payroll',
          value: formatCurrency(stats.payrollCost),
          subtitle: 'Total disbursed / processed',
          badge: 'INR',
          badgeClass: 'bg-slate-100 text-slate-600 border-slate-200/80',
          icon: IndianRupee,
          iconBg: 'bg-rose-50 text-brand-red',
        }
      : null,
    stats.activeCycles !== null
      ? {
          title: 'Appraisal Cycles',
          value: stats.activeCycles,
          subtitle: 'Active review periods',
          badge: 'Performance',
          badgeClass: 'bg-rose-50 text-rose-700 border-rose-200/70',
          icon: TrendingUp,
          iconBg: 'bg-rose-50 text-brand-red',
        }
      : null,
  ].filter(Boolean) as Array<{
    title: string;
    value: string | number;
    subtitle: string;
    badge: string;
    badgeClass: string;
    icon: any;
    iconBg: string;
  }>;

  const quickActions = [
    {
      title: 'Employee Directory',
      code: 'EMP',
      desc: 'View and manage employee profiles, onboarding & org structure',
      path: `${basePath}/employees`,
      icon: Users,
      show: can('employee.view') && basePath !== '/employeedashboard',
    },
    {
      title: 'Attendance & Leave',
      code: 'ATT',
      desc: 'Track daily check-ins, leave requests, balances, and holidays',
      path: `${basePath}/hrms/workforce`,
      icon: CalendarClock,
      show: can('hrms.attendance.view'),
    },
    {
      title: 'Payroll Processing',
      code: 'PAY',
      desc: 'Run monthly payroll, verify variances, and disburse salaries',
      path: `${basePath}/hrms/payroll`,
      icon: IndianRupee,
      show: can('hrms.payroll.view') && basePath !== '/employeedashboard',
    },
    {
      title: 'My Payslips',
      code: 'SLIP',
      desc: 'View monthly salary breakdown and download PDF payslips',
      path: `${basePath}/hrms/my-payslips`,
      icon: FileText,
      show: basePath === '/employeedashboard',
    },
    {
      title: 'Expense Claims',
      code: 'EXP',
      desc: 'Submit reimbursements, review claims, and manage advances',
      path: `${basePath}/hrms/expense-claims`,
      icon: Receipt,
      show: can('hrms.expense_claims.view'),
    },
    {
      title: 'Performance Management',
      code: 'PRF',
      desc: 'Manage appraisal cycles, goals, KRAs, and reviews',
      path: `${basePath}/hrms/performance`,
      icon: TrendingUp,
      show: can('hrms.performance.view'),
    },
    {
      title: 'Users & Access',
      code: 'IAM',
      desc: 'Provision user accounts, assign roles, and configure status',
      path: `${basePath}/users`,
      icon: UserCheck,
      show: can('user.view') && basePath !== '/employeedashboard',
    },
    {
      title: 'Compliance Audit Logs',
      code: 'AUD',
      desc: 'Inspect tamper-evident security logs and export CSV reports',
      path: `${basePath}/audit-logs`,
      icon: ShieldCheck,
      show: can('audit.view') && basePath !== '/employeedashboard',
    },
    {
      title: 'Company Profile',
      code: 'ORG',
      desc: 'Review organization branding, legal entities, and settings',
      path: `${basePath}/account`,
      icon: Building2,
      show: (can('company.view') || can('org.view')) && basePath !== '/employeedashboard',
    },
  ].filter((a) => a.show);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Context Header Banner */}
      <div className="bg-white dark:bg-[#181A1F] border border-slate-200/80 dark:border-white/10 rounded-xl p-5 sm:p-6 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-red-50 text-brand-red border border-red-200/70">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-red" />
              {user?.companyName || user?.organizationName || 'EdgeStone Workspace'}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Welcome back, {user?.username || 'User'}
          </h1>
          <p className="text-[13.5px] text-slate-500 dark:text-slate-400 mt-1">
            Real-time overview of your authorized EdgeStone HRMS modules and operational status.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(user?.roles || []).map((role) => (
            <span
              key={role}
              className="font-mono px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 border border-slate-200/80 dark:border-white/10"
            >
              {role.replace(/^ROLE_/, '').replace(/_/g, ' ')}
            </span>
          ))}
        </div>
      </div>

      {/* Canonical EdgeStone KPI StatCard Grid */}
      {kpiCards.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5 sm:gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="bg-white dark:bg-[#181A1F] p-5 rounded-xl border border-slate-200/80 dark:border-white/10 shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:border-slate-300 hover:shadow-[0_4px_12px_rgba(0,0,0,0.04)] transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
                      {card.title}
                    </p>
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 border border-black/5 ${card.iconBg}`}>
                      <Icon size={15} strokeWidth={2.1} />
                    </div>
                  </div>
                  <div className="flex items-baseline gap-2 flex-wrap">
                    {loading ? (
                      <div className="h-8 w-16 bg-slate-100 dark:bg-white/10 rounded-md animate-pulse my-0.5" />
                    ) : (
                      <h3 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white tracking-tight tabular-nums">
                        {card.value}
                      </h3>
                    )}
                    {!loading && (
                      <span className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${card.badgeClass}`}>
                        {card.badge}
                      </span>
                    )}
                  </div>
                </div>
                <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-white/5">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{card.subtitle}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Module Workspace Cards */}
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Authorized Modules ({quickActions.length})
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((card) => (
            <Link
              key={card.path}
              to={card.path}
              className="group bg-white dark:bg-[#181A1F] border border-slate-200/80 dark:border-white/10 hover:border-slate-300 dark:hover:border-brand-red/40 rounded-2xl p-5 shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.04)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-3.5">
                  <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-brand-red/15 border border-red-100/80 dark:border-brand-red/20 text-brand-red flex items-center justify-center">
                    <card.icon size={19} strokeWidth={2} />
                  </div>
                  <span className="font-mono text-[10.5px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-white/10">
                    {card.code}
                  </span>
                </div>
                <h3 className="text-[15px] font-bold text-slate-900 dark:text-white group-hover:text-brand-red transition-colors tracking-tight">
                  {card.title}
                </h3>
                <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {card.desc}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-white/5 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-red">
                Open Module
                <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
