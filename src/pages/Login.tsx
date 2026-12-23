import { useState } from 'react';
import { AlertCircle, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import FunkyLoader from '../components/ui/FunkyLoader';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth, type User } from '../contexts/AuthContext';
import { getHomePathForUser } from '../components/AccessDenied';
import EdgeStoneLogo from '../components/EdgeStoneLogo';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mfaCode, setMfaCode] = useState('');
  const [mfaStep, setMfaStep] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white p-4 sm:p-6 selection:bg-brand-red selection:text-white relative">
      <div className="w-full max-w-[500px] flex flex-col items-center">
        {/* Centered EdgeStone Brand Mark */}
        <div className="mb-8">
          <EdgeStoneLogo size="lg" subtitle="HRMS" />
        </div>

        {/* Canonical EdgeStone Auth Card */}
        <div className="w-full bg-white px-6 sm:px-12 py-10 rounded-xl shadow-[0_1px_5px_rgba(0,0,0,0.05)] border border-gray-100">
          <div className="text-center mb-8">
            <h1 className="text-[28px] font-bold tracking-tight text-[#2D3748] leading-tight">
              {mfaStep ? 'Two-Factor Verification' : 'Sign in'}
            </h1>
            <p className="text-[14px] text-slate-500 mt-2.5">
              {mfaStep
                ? 'Enter the 6-digit code from your authenticator app'
                : 'Access your EdgeStone Workforce & Operations workspace'}
            </p>
          </div>

          {errorMsg && (
            <div className="mb-6 flex items-start gap-2.5 bg-red-50 border border-brand-red/20 text-brand-red rounded-lg p-4 text-[13px] font-semibold">
              <AlertCircle size={17} className="shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form
            className="space-y-5"
            onSubmit={async (e) => {
              e.preventDefault();
              setIsLoading(true);
              setErrorMsg(null);
              try {
                const payload: any = { email, password };
                if (mfaStep && mfaCode.trim()) payload.mfaCode = mfaCode.trim();

                const response = await api.post('/auth/login', payload);
                if (response?.mfaRequired) {
                  setMfaStep(true);
                  return;
                }

                const userData: User = {
                  id: response.id || '',
                  username: response.username,
                  email,
                  roles: response.roles || [],
                  employeeId: response.employeeId || null,
                  organizationId: response.organizationId || null,
                  organizationName: response.organizationName || null,
                  companyId: response.companyId || null,
                  companyName: response.companyName || null,
                  effectivePermissions: response.effectivePermissions || [],
                  profilePhotoId: response.profilePhotoId || null,
                  companyLogoId: response.companyLogoId || null,
                  primaryColor: response.primaryColor || null,
                  secondaryColor: response.secondaryColor || null,
                  sidebarColor: response.sidebarColor || null,
                  mfaEnabled: !!response.mfaEnabled,
                };

                login(userData);
                sessionStorage.setItem('showWelcomeToast', 'true');
                navigate(getHomePathForUser(userData.roles, userData.effectivePermissions), { replace: true });
              } catch (err: any) {
                setErrorMsg(err?.message || 'Invalid email or password.');
              } finally {
                setIsLoading(false);
              }
            }}
          >
            <div>
              <label className="block text-[14px] font-medium text-slate-600 mb-1.5 ml-0.5">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@edgestone.com"
                className="w-full bg-[#f1f5f9] border border-gray-200/50 px-4 py-3 rounded-lg text-slate-900 text-[15px] placeholder-slate-400/70 focus:outline-none focus:border-brand-red/30 focus:ring-4 focus:ring-brand-red/5 focus:bg-white transition-all"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5 ml-0.5">
                <label className="block text-[14px] font-medium text-slate-600">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-brand-red hover:text-brand-red-hover transition-colors"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-[#f1f5f9] border border-gray-200/50 px-4 py-3 pr-12 rounded-lg text-slate-900 text-[15px] placeholder-slate-400/70 focus:outline-none focus:border-brand-red/30 focus:ring-4 focus:ring-brand-red/5 focus:bg-white transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {mfaStep && (
              <div>
                <label className="flex items-center gap-1.5 text-[14px] font-medium text-slate-600 mb-1.5 ml-0.5">
                  <ShieldCheck size={16} className="text-emerald-600" /> Authenticator Code
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  placeholder="123456"
                  className="w-full bg-[#f1f5f9] border border-emerald-300 px-4 py-3 rounded-lg font-mono text-center tracking-[0.35em] text-lg text-slate-900 focus:outline-none focus:border-emerald-500 focus:bg-white transition-all"
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-lg bg-brand-red hover:bg-brand-red-hover text-white text-[15px] font-bold uppercase tracking-wider shadow-sm transition-all duration-200 active:scale-[0.98] disabled:opacity-70 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <FunkyLoader variant="inline" />
                  Signing in...
                </div>
              ) : mfaStep ? (
                'Verify & Sign In'
              ) : (
                'Sign In'
              )}
            </button>
          </form>
        </div>

        <p className="mt-6 text-xs text-slate-400 font-mono">
          EdgeStone Enterprise Platform &middot; ISO 27001 &amp; SOC 2 Secured
        </p>
      </div>
    </div>
  );
}
