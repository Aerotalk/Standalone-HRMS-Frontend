import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail, AlertCircle } from 'lucide-react';
import logo from '../assets/BumbleERPLogo.png';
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
    <div className="min-h-screen flex items-center justify-center bg-[#f8f9fc] px-6">
      <div className="w-full max-w-[440px]">
        <div className="mb-8 flex items-center justify-center gap-3">
          <img src={logo} alt="HRMS Logo" className="w-12 h-12 object-contain shadow-md rounded-sm" />
          <span className="text-2xl font-bold tracking-tight text-gray-900">HRMS Portal</span>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          {submitted ? (
            <div className="text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 size={28} />
              </div>
              <h1 className="text-xl font-semibold text-gray-900">Check your inbox</h1>
              <p className="text-sm text-gray-500 leading-relaxed">
                If an account exists for <span className="font-medium text-gray-800">{email}</span>, a password reset link has been sent. Please follow the instructions within 30 minutes.
              </p>
              <div className="pt-2 flex flex-col gap-2">
                <Link
                  to="/reset-password"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Already have a reset token? Reset password here
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center gap-1.5 text-sm font-medium text-gray-700 hover:text-gray-900 pt-2"
                >
                  <ArrowLeft size={15} /> Back to Sign In
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="text-center mb-6">
                <div className="w-12 h-12 mx-auto rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3">
                  <Mail size={22} />
                </div>
                <h1 className="text-xl font-semibold text-gray-900">Forgot your password?</h1>
                <p className="text-sm text-gray-500 mt-1">
                  Enter your work email address and we will send you a password reset link.
                </p>
              </div>

              {error && (
                <div className="mb-4 flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-3 py-2.5 rounded-lg text-sm">
                  <AlertCircle size={16} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="text-sm font-semibold text-gray-700 block mb-1.5">
                    Email address <span className="text-primary">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none text-gray-900"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-primary hover:opacity-90 text-white font-semibold py-3 px-4 rounded-xl transition-all shadow-md disabled:opacity-60"
                >
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>

              <div className="mt-6 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900"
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
