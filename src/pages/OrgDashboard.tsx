import DashboardLayout from '../components/layout/DashboardLayout';
import OrgProfileOverview from './OrgProfileOverview';
import { Routes, Route } from 'react-router-dom';
import MyAccounts from './MyAccounts';
import EmployeeDirectory from './EmployeeDirectory';
import DepartmentDirectory from './DepartmentDirectory';
import DesignationDirectory from './DesignationDirectory';
import RolesList from './RolesList';
import CompanyUsersList from './CompanyUsersList';
import AuditLogsPage from './AuditLogsPage';
import PermissionGate from '../components/PermissionGate';
import PayrollDashboard from './hrms/payroll/PayrollDashboard';
import PayrollListing from './hrms/payroll/PayrollListing';
import PayrollRunWizardPage from './hrms/payroll/PayrollRunWizardPage';
import PayrollRunDetailsPage from './hrms/payroll/PayrollRunDetailsPage';
import WorkforceMain from './hrms/workforce/WorkforceMain';
import ExpenseClaimsMain from './hrms/expense-claims/ExpenseClaimsMain';
import PerformanceMain from './hrms/performance/PerformanceMain';
import HomeDashboard from './HomeDashboard';

export default function OrgDashboard() {
  return (
    <DashboardLayout role="org">
      <Routes>
        <Route path="/" element={<HomeDashboard basePath="/orgdashboard" />} />
        <Route path="/account" element={
          <PermissionGate permission="org.view" showDenied>
            <OrgProfileOverview />
          </PermissionGate>
        } />
        <Route path="/my-accounts" element={
          <PermissionGate permission="company.view" showDenied>
            <MyAccounts />
          </PermissionGate>
        } />
        <Route path="/employees" element={
          <PermissionGate permission="employee.view" showDenied>
            <EmployeeDirectory />
          </PermissionGate>
        } />
        <Route path="/departments" element={
          <PermissionGate permission="department.view" showDenied>
            <DepartmentDirectory />
          </PermissionGate>
        } />
        <Route path="/designations" element={
          <PermissionGate permission="designation.view" showDenied>
            <DesignationDirectory />
          </PermissionGate>
        } />
        <Route path="/hrms/workforce/*" element={
          <PermissionGate permission="hrms.attendance.view" showDenied>
            <WorkforceMain />
          </PermissionGate>
        } />
        <Route path="/hrms/payroll" element={
          <PermissionGate permission="hrms.payroll.view" showDenied>
            <PayrollDashboard />
          </PermissionGate>
        } />
        <Route path="/hrms/payroll/run" element={
          <PermissionGate permission="hrms.payroll.run" showDenied>
            <PayrollRunWizardPage />
          </PermissionGate>
        } />
        <Route path="/hrms/payroll/list" element={
          <PermissionGate permission="hrms.payroll.view" showDenied>
            <PayrollListing />
          </PermissionGate>
        } />
        <Route path="/hrms/payroll/runs/:id" element={
          <PermissionGate permission="hrms.payroll.view" showDenied>
            <PayrollRunDetailsPage />
          </PermissionGate>
        } />
        <Route path="/hrms/expense-claims/*" element={
          <PermissionGate permission="hrms.expense_claims.view" showDenied>
            <ExpenseClaimsMain />
          </PermissionGate>
        } />
        <Route path="/hrms/performance/*" element={
          <PermissionGate permission="hrms.performance.view" showDenied>
            <PerformanceMain />
          </PermissionGate>
        } />
        <Route path="/roles" element={
          <PermissionGate permission="role.view" showDenied>
            <RolesList />
          </PermissionGate>
        } />
        <Route path="/users" element={
          <PermissionGate permission="user.view" showDenied>
            <CompanyUsersList />
          </PermissionGate>
        } />
        <Route path="/audit-logs" element={
          <PermissionGate permission="audit.view" showDenied>
            <AuditLogsPage />
          </PermissionGate>
        } />
        <Route path="*" element={<HomeDashboard basePath="/orgdashboard" />} />
      </Routes>
    </DashboardLayout>
  );
}
