import DashboardLayout from '../components/layout/DashboardLayout';
import OrgProfileOverview from './OrgProfileOverview';
import { LayoutGrid } from 'lucide-react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MyAccounts from './MyAccounts';
import EmployeeDirectory from './EmployeeDirectory';
import DepartmentDirectory from './DepartmentDirectory';
import DesignationDirectory from './DesignationDirectory';
import RolesList from './RolesList';
import AdminUsersList from './AdminUsersList';
import AuditLogsPage from './AuditLogsPage';
import PermissionGate from '../components/PermissionGate';

function DefaultView() {
  return (
    <div className="w-full h-[calc(100vh-8rem)] bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/5 rounded-sm shadow-sm flex flex-col items-center justify-center p-8 text-center relative">
      <div className="w-16 h-16 bg-gray-50 dark:bg-white/5 rounded-full flex items-center justify-center mb-6">
        <LayoutGrid size={28} className="text-primary dark:text-secondary" />
      </div>
      <h2 className="text-xl font-semibold text-gray-900 dark:text-white tracking-tight mb-2">
        HRMS Organization Dashboard
      </h2>
      <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto text-sm leading-relaxed">
        Manage companies, employees, departments, designations, roles, and compliance audit logs from the sidebar.
      </p>
    </div>
  );
}

export default function OrgDashboard() {
  return (
    <DashboardLayout>
      <Routes>
        <Route path="/" element={<Navigate to="account" replace />} />
        <Route path="/account" element={<OrgProfileOverview />} />
        <Route path="/my-accounts" element={<MyAccounts />} />
        <Route path="/employees" element={<EmployeeDirectory />} />
        <Route path="/departments" element={<DepartmentDirectory />} />
        <Route path="/designations" element={<DesignationDirectory />} />
        <Route path="/roles" element={
          <PermissionGate permission="role.view">
            <RolesList />
          </PermissionGate>
        } />
        <Route path="/users" element={
          <PermissionGate permission="user.view">
            <AdminUsersList />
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
