import DashboardLayout from '../components/layout/DashboardLayout';
import { LayoutGrid } from 'lucide-react';
import { Routes, Route } from 'react-router-dom';
import CompanyProfile from './CompanyProfile';
import AdminProfile from './AdminProfile';
import RolesList from './RolesList';
import CompanyUsersList from './CompanyUsersList';
import AuditLogsPage from './AuditLogsPage';
import PermissionGate from '../components/PermissionGate';
import EmployeeDirectory from './EmployeeDirectory';
import DepartmentDirectory from './DepartmentDirectory';
import DesignationDirectory from './DesignationDirectory';
import PayrollDashboard from './hrms/payroll/PayrollDashboard';
import PayrollListing from './hrms/payroll/PayrollListing';
import PayrollRunWizardPage from './hrms/payroll/PayrollRunWizardPage';
import WorkforceMain from './hrms/workforce/WorkforceMain';
import ExpenseClaimsMain from './hrms/expense-claims/ExpenseClaimsMain';
import PerformanceMain from './hrms/performance/PerformanceMain';

function DefaultView() {
  return (
    <div className="w-full h-[calc(100vh-8rem)] bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/5 rounded-sm shadow-sm flex flex-col items-center justify-center p-8 text-center">
      <div className="w-16 h-16 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center mb-6">
        <LayoutGrid size={28} className="text-primary dark:text-secondary" />
      </div>
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white tracking-tight mb-2">HRMS Dashboard</h2>
      <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto text-sm leading-relaxed">
        Select an HRMS module from the sidebar to manage employees, attendance, payroll, expense claims, or performance.
      </p>
    </div>
  );
}

export default function CompanyDashboard() {
  return (
    <DashboardLayout role="company">
      <Routes>
        <Route path="/" element={
          <PermissionGate permission="employee.view">
            <WorkforceMain />
          </PermissionGate>
        } />
        <Route path="/employees" element={
          <PermissionGate permission="employee.view">
            <EmployeeDirectory />
          </PermissionGate>
        } />
        <Route path="/departments" element={
          <PermissionGate permission="department.view">
            <DepartmentDirectory />
          </PermissionGate>
        } />
        <Route path="/designations" element={
          <PermissionGate permission="designation.view">
            <DesignationDirectory />
          </PermissionGate>
        } />
        <Route path="/hrms/workforce/*" element={
          <PermissionGate permission="hrms.attendance.view">
            <WorkforceMain />
          </PermissionGate>
        } />
        <Route path="/hrms/payroll" element={
          <PermissionGate permission="hrms.payroll.view">
            <PayrollDashboard />
          </PermissionGate>
        } />
        <Route path="/hrms/payroll/run" element={
          <PermissionGate permission="hrms.payroll.run">
            <PayrollRunWizardPage />
          </PermissionGate>
        } />
        <Route path="/hrms/payroll/list" element={
          <PermissionGate permission="hrms.payroll.view">
            <PayrollListing />
          </PermissionGate>
        } />
        <Route path="/hrms/expense-claims/*" element={
          <PermissionGate permission="hrms.expense_claims.view">
            <ExpenseClaimsMain />
          </PermissionGate>
        } />
        <Route path="/hrms/performance/*" element={
          <PermissionGate permission="hrms.performance.view">
            <PerformanceMain />
          </PermissionGate>
        } />
        <Route path="/account" element={<CompanyProfile />} />
        <Route path="/profile" element={<AdminProfile />} />
        <Route path="/roles" element={
          <PermissionGate permission="role.view">
            <RolesList />
          </PermissionGate>
        } />
        <Route path="/users" element={
          <PermissionGate permission="user.view">
            <CompanyUsersList />
          </PermissionGate>
        } />
        <Route path="/audit-logs" element={
          <PermissionGate permission="audit.view">
            <AuditLogsPage />
          </PermissionGate>
        } />
        <Route path="*" element={<DefaultView />} />
      </Routes>
    </DashboardLayout>
  );
}
