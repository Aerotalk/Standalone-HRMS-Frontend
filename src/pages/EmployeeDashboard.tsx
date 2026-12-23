import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';
import WorkforceMain from './hrms/workforce/WorkforceMain';
import ExpenseClaimsMain from './hrms/expense-claims/ExpenseClaimsMain';
import PerformanceMain from './hrms/performance/PerformanceMain';
import MyPayslipsPage from './hrms/payroll/MyPayslipsPage';
import HomeDashboard from './HomeDashboard';

export default function EmployeeDashboard() {
  return (
    <DashboardLayout role="employee">
      <Routes>
        <Route path="/" element={<HomeDashboard basePath="/employeedashboard" />} />
        <Route path="/hrms/workforce/*" element={<WorkforceMain />} />
        <Route path="/hrms/my-payslips" element={<MyPayslipsPage />} />
        <Route path="/hrms/expense-claims/*" element={<ExpenseClaimsMain />} />
        <Route path="/hrms/performance/*" element={<PerformanceMain />} />
        <Route path="*" element={<HomeDashboard basePath="/employeedashboard" />} />
      </Routes>
    </DashboardLayout>
  );
}
