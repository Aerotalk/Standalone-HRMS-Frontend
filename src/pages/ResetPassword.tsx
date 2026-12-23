import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, KeyRound, AlertCircle } from 'lucide-react';
import EdgeStoneLogo from '../components/EdgeStoneLogo';
import { api } from '../lib/api';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!token.trim()) {
      setError('Reset token is required.');
      return;
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token: token.trim(), newPassword });
      setDone(true);
    } catch (err: any) {
      setError(err?.message || 'Unable to reset password. The token may be invalid or expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white p-4 sm:p-6 selection:bg-brand-red selection:text-white">
      <div className="w-full max-w-[500px] flex flex-col items-center">
        <div className="mb-8">
          <EdgeStoneLogo size="lg" subtitle="HRMS" />
        </div>

        <div className="w-full bg-white px-6 sm:px-12 py-10 rounded-xl shadow-[0_1px_5px_rgba(0,0,0,0.05)] border border-gray-100">
          {done ? (
            <div className="text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 size={28} />
              </div>
              <h1 className="text-2xl font-bold text-[#2D3748]">Password updated</h1>
              <p className="text-[14px] text-slate-500">
                Your password has been updated and prior sessions have been signed out. You can now sign in with your new password.
              </p>
              <Link
                to="/login"
                className="inline-block w-full py-3.5 rounded-lg bg-brand-red hover:bg-brand-red-hover text-white text-[15px] font-bold uppercase tracking-wider transition-all"
              >
                Sign In
              </Link>
            </div>
          ) : (
            <>
              <div className="text-center mb-7">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-red-50 border border-red-100 text-brand-red flex items-center justify-center mb-4">
                  <KeyRound size={22} />
                </div>
                <h1 className="text-[26px] font-bold tracking-tight text-[#2D3748]">Set a new password</h1>
                <p className="text-[14px] text-slate-500 mt-2">
                  Enter your reset token and choose a strong new password.
                </p>
              </div>

              {error && (
                <div className="mb-5 flex items-start gap-2.5 bg-red-50 border border-brand-red/20 text-brand-red rounded-lg p-4 text-[13px] font-semibold">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[14px] font-medium text-slate-600 mb-1.5 ml-0.5">Reset Token</label>
                  <input
                    type="text"
                    required
                    value={token}
                    onChange={(e) => setToken(e.target.value)}
                    placeholder="Paste your reset token"
                    className="w-full bg-[#f1f5f9] border border-gray-200/50 px-4 py-3 rounded-lg text-sm font-mono text-slate-900 placeholder-slate-400/70 focus:outline-none focus:border-brand-red/30 focus:ring-4 focus:ring-brand-red/5 focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[14px] font-medium text-slate-600 mb-1.5 ml-0.5">New Password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full bg-[#f1f5f9] border border-gray-200/50 px-4 py-3 rounded-lg text-[15px] text-slate-900 placeholder-slate-400/70 focus:outline-none focus:border-brand-red/30 focus:ring-4 focus:ring-brand-red/5 focus:bg-white transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[14px] font-medium text-slate-600 mb-1.5 ml-0.5">Confirm New Password</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    className="w-full bg-[#f1f5f9] border border-gray-200/50 px-4 py-3 rounded-lg text-[15px] text-slate-900 placeholder-slate-400/70 focus:outline-none focus:border-brand-red/30 focus:ring-4 focus:ring-brand-red/5 focus:bg-white transition-all"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-lg bg-brand-red hover:bg-brand-red-hover text-white text-[15px] font-bold uppercase tracking-wider shadow-sm transition-all duration-200 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                >
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>

              <div className="mt-6 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors"
                >
                  <ArrowLeft size={15} /> Back to Sign In
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
