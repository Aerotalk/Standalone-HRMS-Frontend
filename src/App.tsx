import { createBrowserRouter, RouterProvider, Navigate, Outlet } from 'react-router-dom';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import NotFound from './pages/NotFound';
import OrgDashboard from './pages/OrgDashboard';
import Profile from './pages/Profile';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';
import CompanyDashboard from './pages/CompanyDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import EmployeeProfile from './pages/EmployeeProfile';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import RolesList from './pages/RolesList';
import SuperAdminLayout from './components/layout/SuperAdminLayout';
import PermissionGate from './components/PermissionGate';
import ErrorBoundary from './components/ErrorBoundary';
import { Toaster } from 'react-hot-toast';
import { BreadcrumbProvider } from './contexts/BreadcrumbContext';
import { UnsavedChangesProvider } from './contexts/UnsavedChangesContext';
import GlobalBlocker from './components/shared/GlobalBlocker';
import { getHomePathForUser } from './components/AccessDenied';
import FunkyLoader from './components/ui/FunkyLoader';

function RootRedirect() {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) return <FunkyLoader />;
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;
  return <Navigate to={getHomePathForUser(user.roles, user.effectivePermissions)} replace />;
}

const router = createBrowserRouter([
  {
    element: (
      <>
        <GlobalBlocker />
        <Outlet />
      </>
    ),
    children: [
      { path: '/', element: <RootRedirect /> },
      { path: '/login', element: <Login /> },
      { path: '/forgot-password', element: <ForgotPassword /> },
      { path: '/reset-password', element: <ResetPassword /> },
      {
        path: '/superadmin',
        element: (
          <ProtectedRoute allowedRoles={['ROLE_SUPER_ADMIN']}>
            <SuperAdminLayout />
          </ProtectedRoute>
        ),
        children: [
          { path: 'organizations', element: <SuperAdminDashboard /> },
          {
            path: 'roles',
            element: (
              <PermissionGate permission="role.view" showDenied>
                <RolesList />
              </PermissionGate>
            ),
          },
        ],
      },
      { path: '/companydashboard/*', element: <ProtectedRoute blockEmployeeOnly><CompanyDashboard /></ProtectedRoute> },
      { path: '/employeedashboard/profile', element: <ProtectedRoute><EmployeeProfile /></ProtectedRoute> },
      { path: '/employeedashboard/*', element: <ProtectedRoute><EmployeeDashboard /></ProtectedRoute> },
      { path: '/orgdashboard/profile', element: <ProtectedRoute blockEmployeeOnly><Profile /></ProtectedRoute> },
      { path: '/orgdashboard/*', element: <ProtectedRoute blockEmployeeOnly><OrgDashboard /></ProtectedRoute> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

function App() {
  return (
    <AuthProvider>
      <BreadcrumbProvider>
        <UnsavedChangesProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#0F172A',
                color: '#FFFFFF',
                borderRadius: '12px',
                fontSize: '13px',
                fontWeight: 600,
                padding: '10px 14px',
                boxShadow: '0 10px 25px rgba(15, 23, 42, 0.16)',
              },
              success: {
                iconTheme: { primary: '#10B981', secondary: '#FFFFFF' },
              },
              error: {
                iconTheme: { primary: '#F24444', secondary: '#FFFFFF' },
              },
            }}
          />
          <ErrorBoundary>
            <RouterProvider router={router} />
          </ErrorBoundary>
        </UnsavedChangesProvider>
      </BreadcrumbProvider>
    </AuthProvider>
  );
}

export default App;
