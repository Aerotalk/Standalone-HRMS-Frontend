import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import WorkforceMain from './hrms/workforce/WorkforceMain';
import ExpenseClaimsMain from './hrms/expense-claims/ExpenseClaimsMain';
import PerformanceMain from './hrms/performance/PerformanceMain';

function DefaultView() {
  return (
    <div className="bg-white dark:bg-[#181a1f] p-8 rounded-xl shadow-sm border border-gray-100 dark:border-white/5 animate-in fade-in duration-300">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Employee Self-Service Portal</h2>
      <p className="text-gray-500 dark:text-gray-400">
        Access your profile, attendance, leave requests, expense claims, and performance reviews from the sidebar.
      </p>
    </div>
  );
}

export default function EmployeeDashboard() {
  return (
    <DashboardLayout role="employee">
      <Routes>
        <Route path="/" element={<WorkforceMain />} />
        <Route path="/hrms/workforce/*" element={<WorkforceMain />} />
        <Route path="/hrms/expense-claims/*" element={<ExpenseClaimsMain />} />
        <Route path="/hrms/performance/*" element={<PerformanceMain />} />
        <Route path="*" element={<DefaultView />} />
      </Routes>
    </DashboardLayout>
  );
}
