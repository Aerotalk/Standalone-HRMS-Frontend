import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail, AlertCircle } from 'lucide-react';
import EdgeStoneLogo from '../components/EdgeStoneLogo';
import { api } from '../lib/api';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError(null);
    try {
      await api.post('/auth/forgot-password', { email: email.trim() });
      setSubmitted(true);
    } catch (err: any) {
      setError(err?.message || 'Unable to process password reset request.');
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
          {submitted ? (
            <div className="text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 size={28} />
              </div>
              <h1 className="text-2xl font-bold text-[#2D3748]">Check your inbox</h1>
              <p className="text-[14px] text-slate-500 leading-relaxed">
                If an account exists for <span className="font-semibold text-slate-800">{email}</span>, a password reset link has been sent. Follow the instructions within 30 minutes.
              </p>
              <div className="pt-2 flex flex-col gap-3">
                <Link
                  to="/reset-password"
                  className="text-xs font-semibold text-brand-red hover:text-brand-red-hover"
                >
                  Already have a reset token? Reset password here
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 pt-1"
                >
                  <ArrowLeft size={15} /> Back to Sign In
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center mb-7">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-red-50 border border-red-100 text-brand-red flex items-center justify-center mb-4">
                  <Mail size={22} />
                </div>
                <h1 className="text-[26px] font-bold tracking-tight text-[#2D3748]">Forgot password?</h1>
                <p className="text-[14px] text-slate-500 mt-2">
                  Enter your work email and we will send you a password reset link.
                </p>
              </div>

              {error && (
                <div className="mb-5 flex items-start gap-2.5 bg-red-50 border border-brand-red/20 text-brand-red rounded-lg p-4 text-[13px] font-semibold">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-[14px] font-medium text-slate-600 mb-1.5 ml-0.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@edgestone.com"
                    className="w-full bg-[#f1f5f9] border border-gray-200/50 px-4 py-3 rounded-lg text-slate-900 text-[15px] placeholder-slate-400/70 focus:outline-none focus:border-brand-red/30 focus:ring-4 focus:ring-brand-red/5 focus:bg-white transition-all"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 rounded-lg bg-brand-red hover:bg-brand-red-hover text-white text-[15px] font-bold uppercase tracking-wider shadow-sm transition-all duration-200 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                >
                  {loading ? 'Sending...' : 'Send Reset Link'}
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
