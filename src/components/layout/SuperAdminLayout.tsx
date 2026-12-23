import { useState, useEffect } from 'react';
import {
  LogOut,
  Sun,
  Moon,
  Building,
  ChevronRight,
  ChevronLeft,
  Menu,
  X,
  CheckCircle2,
  Shield,
} from 'lucide-react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { usePermissions } from '../../hooks/usePermissions';
import { useAuth } from '../../contexts/AuthContext';
import EdgeStoneLogo from '../EdgeStoneLogo';

export default function SuperAdminLayout({ children }: { children?: React.ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const location = useLocation();
  const { can } = usePermissions();
  const { logout, user } = useAuth();

  useEffect(() => {
    if (document.documentElement.classList.contains('dark')) {
      setIsDarkMode(true);
    }
    if (sessionStorage.getItem('showWelcomeToast') === 'true') {
      setShowWelcome(true);
      sessionStorage.removeItem('showWelcomeToast');
    }
  }, []);

  useEffect(() => {
    if (showWelcome) {
      const id = setTimeout(() => setShowWelcome(false), 4000);
      return () => clearTimeout(id);
    }
  }, [showWelcome]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const navConfig = [
    { name: 'Organizations', icon: Building, path: '/superadmin/organizations' },
    { name: 'Roles', icon: Shield, path: '/superadmin/roles', permission: 'role.view' },
  ];

  const navItems = navConfig.filter((item) => !item.permission || can(item.permission));
  const activeItem = navItems.find((i) => location.pathname.startsWith(i.path)) || navItems[0];

  return (
    <div className="h-screen w-full bg-[#F9FAFB] dark:bg-[#0F1115] flex flex-col lg:flex-row font-sans selection:bg-brand-red selection:text-white overflow-hidden relative">
      {/* Welcome Toast */}
      <div
        className={`fixed top-20 right-8 flex items-center gap-3 bg-emerald-50 border border-emerald-200/70 text-emerald-800 px-5 py-3.5 rounded-xl shadow-lg transition-all duration-300 transform z-50 ${
          showWelcome ? 'translate-x-0 opacity-100' : 'translate-x-12 opacity-0 pointer-events-none'
        }`}
      >
        <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
        <div>
          <span className="block text-sm font-bold">Welcome back, {user?.username || 'Super Admin'}!</span>
          <span className="block text-xs mt-0.5 opacity-90">Signed in to EdgeStone Platform Administration.</span>
        </div>
      </div>

      {/* Mobile Overlay */}
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-300 print:hidden ${
          isMobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsMobileOpen(false)}
      />

      {/* EdgeStone White Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 bg-white dark:bg-[#14161B] border-r border-slate-200/70 dark:border-white/10 shadow-[1px_0_12px_rgba(0,0,0,0.02)] flex flex-col transition-[width,transform] duration-300 ease-in-out lg:relative lg:z-30 h-screen print:hidden ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'lg:w-20' : 'lg:w-72'} w-72`}
      >
        <button
          type="button"
          onClick={() => setIsMobileOpen(false)}
          className="absolute right-3 top-4 p-2 text-slate-400 lg:hidden hover:text-brand-red rounded-lg"
          aria-label="Close menu"
        >
          <X size={20} />
        </button>

        <div className="h-[88px] flex items-center justify-center px-4 border-b border-slate-100 dark:border-white/5 shrink-0">
          <EdgeStoneLogo compact={isCollapsed} subtitle="ADMIN" />
        </div>

        <button
          type="button"
          onClick={() => setIsCollapsed((c) => !c)}
          className="absolute -right-3.5 top-8 w-7 h-7 hidden lg:flex items-center justify-center z-50 rounded-full bg-white dark:bg-[#181A1F] border border-slate-200/90 dark:border-white/15 shadow-xs hover:shadow-md text-slate-400 hover:text-brand-red transition-all duration-200 active:scale-95"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronLeft
            size={15}
            strokeWidth={2.4}
            className={`transition-transform duration-300 ${isCollapsed ? 'rotate-180 text-brand-red' : ''}`}
          />
        </button>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto custom-scrollbar">
          {!isCollapsed && (
            <div className="px-3 pb-1 text-[10.5px] font-mono font-semibold text-slate-400 uppercase tracking-widest">
              Platform Console
            </div>
          )}
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                onClick={() => setIsMobileOpen(false)}
                className={`relative flex items-center rounded-xl transition-all duration-200 group ${
                  isCollapsed ? 'justify-center w-11 h-11 mx-auto' : 'gap-3 px-3.5 py-2.5'
                } ${
                  isActive
                    ? 'bg-red-50/90 dark:bg-brand-red/15 text-brand-red font-semibold shadow-2xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50/80 dark:hover:bg-white/5 font-medium'
                }`}
              >
                {isActive && !isCollapsed && (
                  <span className="absolute left-1 top-2.5 bottom-2.5 w-1 bg-brand-red rounded-full" />
                )}
                <Icon
                  size={19}
                  strokeWidth={isActive ? 2.3 : 1.9}
                  className={isActive ? 'text-brand-red' : 'text-slate-400 group-hover:text-slate-700'}
                />
                {!isCollapsed && <span className="text-[14px] tracking-tight">{item.name}</span>}
              </Link>
            );
          })}
        </nav>

        <div className={`border-t border-slate-100 dark:border-white/10 ${isCollapsed ? 'p-2 flex justify-center' : 'p-3'}`}>
          <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-3 px-2 py-1.5'}`}>
            <div className="relative w-10 h-10 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center text-brand-red font-mono font-bold text-xs shrink-0">
              {user?.username ? user.username.substring(0, 2).toUpperCase() : 'SA'}
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0">
                <p className="text-[13.5px] font-bold text-slate-900 dark:text-white truncate">
                  {user?.username || 'Super Admin'}
                </p>
                <p className="text-[11px] font-mono text-slate-500 uppercase tracking-wide">System Admin</p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <header className="sticky top-0 z-20 flex items-center justify-between px-4 sm:px-8 py-4 bg-white/80 dark:bg-[#14161B]/85 backdrop-blur-md border-b border-gray-100 dark:border-white/10 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              className="p-2 lg:hidden text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-slate-800 dark:text-white truncate">
                {activeItem?.name || 'Platform Admin'}
              </h1>
              <div className="hidden sm:flex items-center text-[11.5px] text-slate-400 font-medium">
                <span>EdgeStone Admin</span>
                <ChevronRight size={12} className="mx-1.5 text-slate-300" />
                <span className="text-brand-red font-semibold">{activeItem?.name || 'Console'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2.5 bg-white dark:bg-[#181A1F] text-slate-500 hover:bg-slate-100 border border-gray-100 dark:border-white/10 rounded-full shadow-xs transition-all"
            >
              {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center gap-2 px-2 py-1 bg-white dark:bg-[#181A1F] border border-slate-200/80 dark:border-white/10 rounded-full shadow-xs hover:bg-slate-50 transition-all"
              >
                <div className="w-7 h-7 rounded-full bg-red-50 text-brand-red flex items-center justify-center font-mono font-bold text-[11px]">
                  {user?.username ? user.username.substring(0, 2).toUpperCase() : 'SA'}
                </div>
              </button>
              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#181A1F] border border-slate-200/80 dark:border-white/10 shadow-2xl py-1.5 z-50 rounded-2xl">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-white/10">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{user?.username || 'Super Admin'}</p>
                    <p className="text-xs text-slate-500 truncate mt-0.5">{user?.email || 'superadmin@edgestone.local'}</p>
                  </div>
                  <div className="py-1">
                    <button
                      type="button"
                      className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-brand-red hover:bg-red-50 w-full text-left"
                      onClick={() => {
                        setIsProfileOpen(false);
                        logout();
                      }}
                    >
                      <LogOut size={15} />
                      Log Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:p-8">
          <div className="max-w-[1600px] mx-auto">{children || <Outlet />}</div>
        </main>
      </div>
    </div>
  );
}
