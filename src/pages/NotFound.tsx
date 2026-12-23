import { FileQuestion, ArrowLeft, Home } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { getHomePathForUser } from '../components/AccessDenied';

export default function NotFound() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const homePath = isAuthenticated && user
    ? getHomePathForUser(user.roles, user.effectivePermissions)
    : '/login';

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8f9fc] dark:bg-[#0f1115] p-6">
      <div className="max-w-md w-full bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/10 rounded-xl shadow-sm p-8 text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-primary/10 text-primary flex items-center justify-center mb-4">
          <FileQuestion size={30} />
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-1">404 Not Found</p>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Page not found</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed mb-6">
          The page you are looking for does not exist, may have been moved, or the URL might be misspelled.
        </p>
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
            <Home size={15} /> {isAuthenticated ? 'Return to Dashboard' : 'Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
}
