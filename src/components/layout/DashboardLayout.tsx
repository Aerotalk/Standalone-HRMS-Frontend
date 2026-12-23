import React, { useState, useEffect } from 'react';
import logo from '../../assets/BumbleERPLogo.png';
import {
  User,
  LogOut,
  Sun,
  Moon,
  ChevronDown,
  ChevronRight,
  Bell,
  Search,
  CheckCircle2,
  Shield,
  Building2,
  Menu
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { usePermissions } from '../../hooks/usePermissions';
import { useAvatarUrl } from '../../hooks/useAvatarUrl';
import { useBreadcrumbContext } from '../../contexts/BreadcrumbContext';
import IdleTimeoutModal from '../IdleTimeoutModal';
import { api } from '../../lib/api';

export default function DashboardLayout({ children, role = 'org' }: { children: React.ReactNode, role?: 'org' | 'company' | 'employee' }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<{ title: string; subtitle: string; path: string }[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [expandedMenu, setExpandedMenu] = useState<string | null>(null);
  const [showWelcome, setShowWelcome] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const { user, logout } = useAuth();
  const { can } = usePermissions();

  const userEmail = user?.email || 'user';
  const orgName = user?.companyName || user?.organizationName || 'My Organization';
  const displayName = user?.username || userEmail;
  const userInitials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase() || userEmail.substring(0, 2).toUpperCase();

  const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
  const companyLogoUrl = user?.companyLogoId ? `${API_BASE_URL}/admin/files/${user.companyLogoId}` : null;
  const avatarUrl = useAvatarUrl(user?.profilePhotoId);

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

  const basePath = role === 'company' ? '/companydashboard' : role === 'employee' ? '/employeedashboard' : '/orgdashboard';

  type SubItem = { name: string; path?: string; permission?: string };
  type NavItem = { name: string; icon: any; permission?: string; subItems: SubItem[] };

  const navConfig: NavItem[] = role === 'employee' ? [
    {
      name: 'My Profile',
      icon: User,
      subItems: [{ name: 'Profile Details', path: `${basePath}/profile` }]
    },
    {
      name: 'Self Service',
      icon: Building2,
      subItems: [
        { name: 'Attendance & Leave', path: `${basePath}/hrms/workforce`, permission: 'hrms.attendance.view' },
        { name: 'My Payslips', path: `${basePath}/hrms/my-payslips` },
        { name: 'Expense Claims', path: `${basePath}/hrms/expense-claims`, permission: 'hrms.expense_claims.view' },
        { name: 'Performance', path: `${basePath}/hrms/performance`, permission: 'hrms.performance.view' }
      ]
    }
  ] : [
    {
      name: 'Company',
      icon: Building2,
      subItems: [
        { name: 'Home Dashboard', path: basePath },
        { name: 'Overview', path: `${basePath}/account`, permission: role === 'org' ? 'org.view' : 'company.view' },
        ...(role === 'org' ? [{ name: 'My Accounts', path: `${basePath}/my-accounts`, permission: 'company.view' }] : [])
      ]
    },
    {
      name: 'HRMS',
      icon: User,
      subItems: [
        { name: 'Employee Directory', path: `${basePath}/employees`, permission: 'employee.view' },
        { name: 'Departments', path: `${basePath}/departments`, permission: 'department.view' },
        { name: 'Designations', path: `${basePath}/designations`, permission: 'designation.view' },
        { name: 'Attendance & Leave', path: `${basePath}/hrms/workforce`, permission: 'hrms.attendance.view' },
        { name: 'Payroll', path: `${basePath}/hrms/payroll`, permission: 'hrms.payroll.view' },
        { name: 'Expense Claims', path: `${basePath}/hrms/expense-claims`, permission: 'hrms.expense_claims.view' },
        { name: 'Performance Management', path: `${basePath}/hrms/performance`, permission: 'hrms.performance.view' }
      ]
    },
    {
      name: 'Administration',
      icon: Shield,
      subItems: [
        { name: 'Roles', path: `${basePath}/roles`, permission: 'role.view' },
        { name: 'Users', path: `${basePath}/users`, permission: 'user.view' },
        { name: 'Audit Logs', path: `${basePath}/audit-logs`, permission: 'audit.view' }
      ]
    }
  ];

  const navItems = navConfig
    .map(item => ({
      ...item,
      subItems: item.subItems.filter(sub => !sub.permission || can(sub.permission))
    }))
    .filter(item => item.subItems.length > 0);

  const searchableItems = navItems.flatMap(group =>
    group.subItems
      .filter(sub => Boolean(sub.path))
      .map(sub => ({
        group: group.name,
        name: sub.name,
        path: sub.path!,
      }))
  );

  const searchMatches = searchQuery.trim()
    ? searchableItems.filter(
        item =>
          item.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) ||
          item.group.toLowerCase().includes(searchQuery.trim().toLowerCase())
      )
    : [];

  useEffect(() => {
    if (!isNotificationsOpen) return;
    let cancelled = false;
    const loadNotifications = async () => {
      const items: { title: string; subtitle: string; path: string }[] = [];
      try {
        if (can('hrms.leave.approve') || can('hrms.attendance.manage')) {
          const pendingLeaves = await api.get('/hrms/leave/applications', { params: { status: 'Pending' } });
          if (Array.isArray(pendingLeaves) && pendingLeaves.length > 0) {
            items.push({
              title: `${pendingLeaves.length} pending leave request${pendingLeaves.length > 1 ? 's' : ''}`,
              subtitle: 'Review and approve in Approval Queue',
              path: `${basePath}/hrms/workforce/leave/approvals`,
            });
          }
        }
        if (can('hrms.expense_claims.approve')) {
          const claims = await api.get('/hrms/expense-claims/claims');
          const pendingClaims = Array.isArray(claims)
            ? claims.filter((c: any) => ['Submitted', 'Pending'].includes(c.status))
            : [];
          if (pendingClaims.length > 0) {
            items.push({
              title: `${pendingClaims.length} expense claim${pendingClaims.length > 1 ? 's' : ''} awaiting review`,
              subtitle: 'Open Pending Expense Approvals',
              path: `${basePath}/hrms/expense-claims/approvals/pending`,
            });
          }
        }
      } catch {
        // Ignore transient notification fetch errors
      }
      if (!cancelled) setNotifications(items);
    };
    loadNotifications();
    return () => { cancelled = true; };
  }, [isNotificationsOpen, basePath]);

  let activeModuleName = '';
  let activePageName = '';

  for (const item of navItems) {
    for (const sub of item.subItems) {
      if (sub.path && location.pathname === sub.path) {
        activeModuleName = item.name;
        activePageName = sub.name;
        break;
      }
    }
    if (activeModuleName) break;
  }

  if (!activeModuleName) {
    let longestMatchLen = 0;
    for (const item of navItems) {
      for (const sub of item.subItems) {
        if (sub.path && sub.path !== basePath && location.pathname.startsWith(sub.path)) {
          if (sub.path.length > longestMatchLen) {
            longestMatchLen = sub.path.length;
            activeModuleName = item.name;
            activePageName = sub.name;
          }
        }
      }
    }
  }

  if (!activeModuleName && location.pathname.includes('/profile')) {
    activeModuleName = 'Profile';
    activePageName = 'Profile Settings';
  }

  useEffect(() => {
    if (activeModuleName) {
      setExpandedMenu(prev => (prev === activeModuleName ? prev : activeModuleName));
    }
  }, [activeModuleName]);

  const { breadcrumbs } = useBreadcrumbContext();

  return (
    <div className="min-h-screen bg-[#f8f9fc] dark:bg-[#0f1115] flex transition-colors duration-200 font-sans">
      <IdleTimeoutModal />

      <div className={`fixed top-20 right-8 flex items-center gap-3 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800/50 text-green-700 dark:text-green-400 px-5 py-3.5 rounded-sm shadow-xl transition-all duration-500 transform z-50 ${showWelcome ? 'translate-x-0 opacity-100' : 'translate-x-12 opacity-0 pointer-events-none'}`}>
        <CheckCircle2 size={20} />
        <div>
          <span className="block text-sm font-bold">Welcome back!</span>
          <span className="block text-xs mt-0.5 opacity-90">Signed in as {user?.username || orgName}.</span>
        </div>
      </div>

      <button
        onClick={() => setIsSidebarOpen(true)}
        className={`fixed left-4 top-1/2 -translate-y-1/2 z-30 p-2.5 bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/10 rounded-full shadow-lg text-gray-600 dark:text-gray-300 hover:text-primary transition-all duration-500 ${isSidebarOpen ? 'opacity-0 scale-50 pointer-events-none' : 'opacity-100 scale-100'}`}
        title="Open Sidebar"
      >
        <Menu size={20} />
      </button>

      <aside
        style={{ backgroundColor: user?.sidebarColor || undefined }}
        className={`w-[220px] xl:w-[260px] ${!user?.sidebarColor ? 'bg-slate-900 dark:bg-slate-950' : ''} text-gray-300 flex flex-col fixed top-4 bottom-4 left-4 z-40 rounded-2xl border border-primary/30 shadow-2xl shadow-primary/20 transition-all duration-500 origin-left ${isSidebarOpen ? 'scale-100 opacity-100' : 'scale-0 opacity-0 pointer-events-none'}`}
      >
        <button
          onClick={() => setIsSidebarOpen(false)}
          className="absolute -right-4 top-1/2 -translate-y-1/2 w-9 h-9 bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/10 rounded-full flex items-center justify-center text-gray-600 dark:text-gray-300 hover:text-primary shadow-lg transition-all z-50 cursor-pointer"
          title="Close Sidebar"
        >
          <Menu size={18} />
        </button>

        <div className="h-16 w-full flex items-center justify-center p-3 border-b border-white/5 bg-black/10 box-border overflow-hidden rounded-t-2xl">
          {companyLogoUrl && role === 'company' ? (
            <img src={companyLogoUrl} alt={`${orgName} Logo`} className="w-full h-full object-contain rounded-sm shadow-sm" />
          ) : (
            <img src={logo} alt="HRMS Logo" className="w-full h-full object-contain rounded-sm shadow-sm" />
          )}
        </div>

        <nav className="flex-1 py-6 flex flex-col gap-1 px-4 overflow-y-auto custom-scrollbar">
          <div className="text-[11px] font-semibold text-white/40 uppercase tracking-wider mb-2 px-2">
            HRMS Suite
          </div>

          {navItems.map((item) => {
            const isExpanded = expandedMenu === item.name;
            const hasActiveSub = activeModuleName === item.name;
            return (
              <div key={item.name} className="mb-1">
                <button
                  onClick={() => setExpandedMenu(isExpanded ? null : item.name)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium transition-all duration-200 rounded-sm ${hasActiveSub && !isExpanded ? 'bg-white/5 text-white border-l-2 border-primary' : 'text-gray-400 hover:bg-white/5 hover:text-white border-l-2 border-transparent'}`}
                >
                  <div className="flex items-center gap-3">
                    <item.icon size={18} className={hasActiveSub ? 'text-secondary' : 'text-gray-400'} />
                    {item.name}
                  </div>
                  <ChevronRight size={14} className={`transition-transform duration-200 ${isExpanded ? 'rotate-90 text-white' : 'text-gray-500'}`} />
                </button>

                <div className={`overflow-hidden transition-all duration-200 ease-in-out ${isExpanded ? 'max-h-[800px] opacity-100 mt-1' : 'max-h-0 opacity-0'}`}>
                  <div className="pl-9 pr-3 py-1 flex flex-col gap-1 border-l border-white/10 ml-5 relative">
                    {item.subItems.map(sub => {
                      const isActive = activeModuleName === item.name && activePageName === sub.name;
                      return (
                        <Link
                          key={sub.name}
                          to={sub.path || '#'}
                          className={`block py-2 text-sm transition-colors rounded-sm px-3 relative ${isActive ? 'text-white bg-white/10 font-medium' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
                        >
                          {isActive && <div className="absolute left-[-17px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-secondary border-2 border-slate-900" />}
                          {sub.name}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5 bg-black/10 flex items-center justify-between rounded-b-2xl">
          <div className="flex items-center gap-3 w-full">
            <div className="w-8 h-8 rounded-sm bg-primary flex items-center justify-center text-white font-bold text-xs overflow-hidden shrink-0">
              {avatarUrl ? <img src={avatarUrl} alt="User Avatar" className="w-full h-full object-cover" /> : userInitials}
            </div>
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-sm font-medium text-white truncate w-full">{user?.username || 'User'}</span>
              <span className="text-[10px] text-gray-400 truncate">{orgName}</span>
            </div>
          </div>
        </div>
      </aside>

      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/40 z-30 md:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      <div className={`flex-1 flex flex-col min-h-screen min-w-0 transition-all duration-300 ease-in-out ${isSidebarOpen ? 'md:ml-[252px] xl:ml-[292px]' : 'md:ml-[72px]'}`}>
        <header className="h-16 mt-4 mx-4 lg:mx-6 xl:mx-8 bg-white/95 dark:bg-[#181a1f]/95 backdrop-blur-md border border-gray-200 dark:border-white/10 rounded-xl shadow-md flex items-center justify-between px-4 lg:px-6 xl:px-8 sticky top-4 z-20">
          <div className="flex items-center text-sm text-gray-500 dark:text-gray-400 font-medium min-w-0 mr-4">
            <Link to={basePath} className="hover:text-gray-800 dark:hover:text-gray-200 shrink-0">Dashboard</Link>
            {breadcrumbs?.length > 0 ? (
              breadcrumbs.map((crumb, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <React.Fragment key={index}>
                    <ChevronRight size={14} className="mx-2 shrink-0" />
                    {crumb.path && !isLast ? (
                      <Link to={crumb.path} className="hover:text-gray-800 dark:hover:text-gray-200 shrink-0">{crumb.label}</Link>
                    ) : (
                      <span className={isLast ? 'text-primary dark:text-secondary truncate' : 'truncate'}>{crumb.label}</span>
                    )}
                  </React.Fragment>
                );
              })
            ) : activeModuleName ? (
              <>
                <ChevronRight size={14} className="mx-2 shrink-0" />
                <span className="text-gray-500 dark:text-gray-400 shrink-0">{activeModuleName}</span>
                {activePageName && (
                  <>
                    <ChevronRight size={14} className="mx-2 shrink-0" />
                    <span className="text-primary dark:text-secondary truncate">{activePageName}</span>
                  </>
                )}
              </>
            ) : null}
          </div>

          <div className="flex items-center gap-2 lg:gap-3 relative shrink-0">
            <div className="relative mr-2 hidden lg:block">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" size={14} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setTimeout(() => setIsSearchFocused(false), 180)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchMatches.length > 0) {
                    navigate(searchMatches[0].path);
                    setSearchQuery('');
                    setIsSearchFocused(false);
                  }
                }}
                placeholder="Jump to module..."
                className="pl-8 pr-4 py-1.5 text-sm bg-gray-100 dark:bg-black/20 border-transparent focus:bg-white dark:focus:bg-[#181a1f] focus:border-primary rounded-sm transition-all outline-none w-40 focus:w-56 border"
              />
              {isSearchFocused && searchQuery.trim().length > 0 && (
                <div className="absolute right-0 mt-1.5 w-64 bg-white dark:bg-[#1f2229] border border-gray-200 dark:border-white/10 rounded-md shadow-xl z-50 py-1">
                  {searchMatches.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-gray-400">No matching modules</div>
                  ) : (
                    searchMatches.map((m) => (
                      <button
                        key={m.path}
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          navigate(m.path);
                          setSearchQuery('');
                          setIsSearchFocused(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-gray-50 dark:hover:bg-white/5 flex items-center justify-between"
                      >
                        <span className="font-medium text-gray-800 dark:text-gray-200">{m.name}</span>
                        <span className="text-[10px] text-gray-400">{m.group}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsNotificationsOpen(!isNotificationsOpen);
                  setIsProfileOpen(false);
                }}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 relative"
                title="Notifications"
              >
                <Bell size={18} />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
                )}
              </button>
              {isNotificationsOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-[#1f2229] border border-gray-100 dark:border-white/10 shadow-xl py-2 z-50 rounded-md">
                  <div className="px-4 py-2 border-b border-gray-100 dark:border-white/5 flex items-center justify-between">
                    <span className="text-xs font-semibold text-gray-900 dark:text-white">Notifications</span>
                    <span className="text-[10px] text-gray-400">{notifications.length} active</span>
                  </div>
                  {notifications.length === 0 ? (
                    <div className="px-4 py-6 text-center text-xs text-gray-400">
                      You're all caught up! No pending actions.
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100 dark:divide-white/5">
                      {notifications.map((n, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setIsNotificationsOpen(false);
                            navigate(n.path);
                          }}
                          className="w-full text-left px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors"
                        >
                          <div className="text-xs font-semibold text-gray-800 dark:text-gray-200">{n.title}</div>
                          <div className="text-[11px] text-gray-500 mt-0.5">{n.subtitle}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button onClick={toggleTheme} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
              {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="h-5 w-px bg-gray-200 dark:bg-gray-700 mx-1"></div>
            <div className="relative">
              <button onClick={() => { setIsProfileOpen(!isProfileOpen); setIsNotificationsOpen(false); }} className="flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-white/5 p-1.5 rounded-sm">
                <div className="w-7 h-7 bg-primary/10 dark:bg-primary/20 text-primary dark:text-secondary flex items-center justify-center font-bold text-xs rounded-sm overflow-hidden">
                  {avatarUrl ? <img src={avatarUrl} alt="User Avatar" className="w-full h-full object-cover" /> : userInitials}
                </div>
                <ChevronDown size={14} className="text-gray-400" />
              </button>
              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#1f2229] border border-gray-100 dark:border-white/10 shadow-xl py-1 z-50 rounded-sm">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-white/5">
                    <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.username || orgName}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 truncate">{userEmail}</p>
                  </div>
                  <div className="py-1">
                    <Link to={`${basePath}/profile`} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-white/5" onClick={() => setIsProfileOpen(false)}>
                      <User size={15} className="text-gray-400" />
                      View Profile & MFA
                    </Link>
                  </div>
                  <div className="border-t border-gray-100 dark:border-white/5 py-1">
                    <button
                      className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 w-full text-left"
                      onClick={() => { setIsProfileOpen(false); logout(); }}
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
        <main className="flex-1 p-4 lg:p-6 xl:p-8">{children}</main>
      </div>
    </div>
  );
}
