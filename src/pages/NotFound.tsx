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
    <div className="min-h-screen flex items-center justify-center bg-[#F9FAFB] dark:bg-[#0F1115] p-6">
      <div className="max-w-md w-full bg-white dark:bg-[#181A1F] border border-slate-200/80 dark:border-white/10 rounded-2xl shadow-[0_1px_5px_rgba(0,0,0,0.05)] p-8 text-center">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-red-50 dark:bg-brand-red/15 border border-red-100 text-brand-red flex items-center justify-center mb-4">
          <FileQuestion size={30} />
        </div>
        <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-brand-red mb-1.5">404 Not Found</p>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Page not found</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
          The page you are looking for does not exist, may have been moved, or the URL might be misspelled.
        </p>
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
            <Home size={15} /> {isAuthenticated ? 'Return to Dashboard' : 'Sign In'}
          </button>
        </div>
      </div>
    </div>
  );
}
