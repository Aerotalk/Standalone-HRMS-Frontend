import React, { useState, useEffect } from 'react';
import {
  User,
  LogOut,
  Sun,
  Moon,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Bell,
  Search,
  CheckCircle2,
  Shield,
  Building2,
  Menu,
  RefreshCw,
  X,
} from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { usePermissions } from '../../hooks/usePermissions';
import { useAvatarUrl } from '../../hooks/useAvatarUrl';
import { useBreadcrumbContext } from '../../contexts/BreadcrumbContext';
import IdleTimeoutModal from '../IdleTimeoutModal';
import EdgeStoneLogo from '../EdgeStoneLogo';
import { api, clearApiCache } from '../../lib/api';

export default function DashboardLayout({
  children,
  role = 'org',
}: {
  children: React.ReactNode;
  role?: 'org' | 'company' | 'employee';
}) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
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
  const orgName = user?.companyName || user?.organizationName || 'EdgeStone';
  const displayName = user?.username || userEmail;
  const primaryRoleLabel = (user?.roles?.[0] || 'Member')
    .replace(/^ROLE_/, '')
    .replace(/_/g, ' ');
  const userInitials =
    displayName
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

  // Close mobile drawer automatically on route change
  useEffect(() => {
    setIsMobileOpen(false);
  }, [location.pathname]);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleGlobalRefresh = () => {
    setIsRefreshing(true);
    clearApiCache();
    setTimeout(() => {
      setIsRefreshing(false);
      window.location.reload();
    }, 350);
  };

  const basePath =
    role === 'company' ? '/companydashboard' : role === 'employee' ? '/employeedashboard' : '/orgdashboard';

  type SubItem = { name: string; path?: string; permission?: string };
  type NavItem = { name: string; icon: any; permission?: string; subItems: SubItem[] };

  const navConfig: NavItem[] =
    role === 'employee'
      ? [
          {
            name: 'My Profile',
            icon: User,
            subItems: [{ name: 'Profile Details', path: `${basePath}/profile` }],
          },
          {
            name: 'Self Service',
            icon: Building2,
            subItems: [
              { name: 'Attendance & Leave', path: `${basePath}/hrms/workforce`, permission: 'hrms.attendance.view' },
              { name: 'My Payslips', path: `${basePath}/hrms/my-payslips` },
              { name: 'Expense Claims', path: `${basePath}/hrms/expense-claims`, permission: 'hrms.expense_claims.view' },
              { name: 'Performance', path: `${basePath}/hrms/performance`, permission: 'hrms.performance.view' },
            ],
          },
        ]
      : [
          {
            name: 'Company',
            icon: Building2,
            subItems: [
              { name: 'Home Dashboard', path: basePath },
              { name: 'Overview', path: `${basePath}/account`, permission: role === 'org' ? 'org.view' : 'company.view' },
              ...(role === 'org' ? [{ name: 'My Accounts', path: `${basePath}/my-accounts`, permission: 'company.view' }] : []),
            ],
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
              { name: 'Performance Management', path: `${basePath}/hrms/performance`, permission: 'hrms.performance.view' },
            ],
          },
          {
            name: 'Administration',
            icon: Shield,
            subItems: [
              { name: 'Roles', path: `${basePath}/roles`, permission: 'role.view' },
              { name: 'Users', path: `${basePath}/users`, permission: 'user.view' },
              { name: 'Audit Logs', path: `${basePath}/audit-logs`, permission: 'audit.view' },
            ],
          },
        ];

  const navItems = navConfig
    .map((item) => ({
      ...item,
      subItems: item.subItems.filter((sub) => !sub.permission || can(sub.permission)),
    }))
    .filter((item) => item.subItems.length > 0);

  const searchableItems = navItems.flatMap((group) =>
    group.subItems
      .filter((sub) => Boolean(sub.path))
      .map((sub) => ({
        group: group.name,
        name: sub.name,
        path: sub.path!,
      }))
  );

  const searchMatches = searchQuery.trim()
    ? searchableItems.filter(
        (item) =>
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
    return () => {
      cancelled = true;
    };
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
      setExpandedMenu((prev) => (prev === activeModuleName ? prev : activeModuleName));
    }
  }, [activeModuleName]);

  const { breadcrumbs } = useBreadcrumbContext();
  const topbarTitle =
    breadcrumbs?.length > 0
      ? breadcrumbs[breadcrumbs.length - 1].label
      : activePageName || 'Dashboard';

  return (
    <div className="h-screen w-full bg-[#F9FAFB] dark:bg-[#0F1115] flex flex-col lg:flex-row font-sans selection:bg-brand-red selection:text-white overflow-hidden relative">
      <IdleTimeoutModal />

      {/* Welcome Toast */}
      <div
        className={`fixed top-20 right-8 flex items-center gap-3 bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200/70 dark:border-emerald-800/50 text-emerald-800 dark:text-emerald-300 px-5 py-3.5 rounded-xl shadow-lg transition-all duration-300 transform z-50 ${
          showWelcome ? 'translate-x-0 opacity-100' : 'translate-x-12 opacity-0 pointer-events-none'
        }`}
      >
        <CheckCircle2 size={18} className="text-emerald-600 shrink-0" />
        <div>
          <span className="block text-sm font-bold">Welcome back!</span>
          <span className="block text-xs mt-0.5 opacity-90">Signed in as {user?.username || orgName}.</span>
        </div>
      </div>

      {/* Mobile Overlay */}
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-xs z-40 lg:hidden transition-opacity duration-300 print:hidden ${
          isMobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsMobileOpen(false)}
      />

      {/* EdgeStone Enterprise Light Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 bg-white dark:bg-[#14161B] border-r border-slate-200/70 dark:border-white/10 shadow-[1px_0_12px_rgba(0,0,0,0.02)] flex flex-col transition-[width,transform] duration-300 ease-in-out lg:relative lg:z-30 h-screen print:hidden ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isCollapsed ? 'lg:w-20' : 'lg:w-72'} w-72`}
      >
        <button
          type="button"
          onClick={() => setIsMobileOpen(false)}
          className="absolute right-3 top-4 p-2 text-slate-400 lg:hidden hover:text-brand-red hover:bg-slate-50 dark:hover:bg-white/5 rounded-lg transition-colors"
          aria-label="Close navigation menu"
        >
          <X size={20} />
        </button>

        {/* Brand Logo Header */}
        <Link
          to={basePath}
          className={`h-[88px] flex items-center justify-center border-b border-slate-100 dark:border-white/5 overflow-hidden transition-[padding] duration-300 shrink-0 ${
            isCollapsed ? 'lg:px-2' : 'px-5'
          }`}
        >
          {companyLogoUrl && role === 'company' ? (
            <img
              src={companyLogoUrl}
              alt={`${orgName} Logo`}
              className={`max-h-12 w-auto object-contain transition-transform duration-300 ${
                isCollapsed ? 'scale-75' : 'scale-100'
              }`}
            />
          ) : (
            <EdgeStoneLogo compact={isCollapsed} subtitle="HRMS" />
          )}
        </Link>

        {/* Desktop Border-Straddling Collapse Toggle */}
        <button
          type="button"
          onClick={() => setIsCollapsed((c) => !c)}
          className="absolute -right-3.5 top-8 w-7 h-7 hidden lg:flex items-center justify-center z-50 rounded-full bg-white dark:bg-[#181A1F] border border-slate-200/90 dark:border-white/15 shadow-xs hover:shadow-md text-slate-400 hover:text-brand-red hover:border-slate-300 transition-all duration-200 active:scale-95 cursor-pointer"
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <ChevronLeft
            size={15}
            strokeWidth={2.4}
            className={`transition-transform duration-300 ease-in-out ${
              isCollapsed ? 'rotate-180 text-brand-red' : 'rotate-0'
            }`}
          />
        </button>

        {/* Navigation Links */}
        <nav
          className={`flex-1 py-4 space-y-1.5 transition-all duration-300 ${
            isCollapsed
              ? 'px-2 overflow-visible'
              : 'px-3 overflow-y-auto overflow-x-hidden custom-scrollbar'
          }`}
        >
          {!isCollapsed && (
            <div className="px-3 pb-1 text-[10.5px] font-mono font-semibold text-slate-400 uppercase tracking-widest">
              Workspace
            </div>
          )}

          {navItems.map((item) => {
            const isExpanded = expandedMenu === item.name;
            const hasActiveSub = activeModuleName === item.name;
            const Icon = item.icon;
            const firstPath = item.subItems[0]?.path || basePath;

            if (isCollapsed) {
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => {
                    setIsCollapsed(false);
                    setExpandedMenu(item.name);
                    if (firstPath) navigate(firstPath);
                  }}
                  className={`relative flex items-center justify-center w-11 h-11 mx-auto rounded-xl transition-all duration-200 group ${
                    hasActiveSub
                      ? 'bg-red-50/90 dark:bg-brand-red/15 text-brand-red font-semibold shadow-2xs'
                      : 'text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50/80 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon
                    size={20}
                    strokeWidth={hasActiveSub ? 2.3 : 1.9}
                    className={hasActiveSub ? 'text-brand-red' : 'text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'}
                  />
                  <div className="absolute left-[calc(100%+14px)] top-1/2 -translate-y-1/2 px-3 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-lg shadow-xl opacity-0 -translate-x-1 pointer-events-none group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150 whitespace-nowrap z-[100]">
                    {item.name}
                  </div>
                </button>
              );
            }

            return (
              <div key={item.name} className="space-y-1">
                <button
                  type="button"
                  onClick={() => setExpandedMenu(isExpanded ? null : item.name)}
                  className={`relative w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[14px] transition-all duration-200 group ${
                    hasActiveSub && !isExpanded
                      ? 'bg-red-50/90 dark:bg-brand-red/15 text-brand-red font-semibold shadow-2xs'
                      : hasActiveSub
                        ? 'text-slate-900 dark:text-white font-semibold bg-slate-50/70 dark:bg-white/[0.04]'
                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50/80 dark:hover:bg-white/5 font-medium'
                  }`}
                >
                  {hasActiveSub && !isExpanded && (
                    <span className="absolute left-1 top-2.5 bottom-2.5 w-1 bg-brand-red rounded-full" />
                  )}
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      size={19}
                      strokeWidth={hasActiveSub ? 2.2 : 1.9}
                      className={`shrink-0 transition-colors ${
                        hasActiveSub
                          ? 'text-brand-red'
                          : 'text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-200'
                      }`}
                    />
                    <span className="truncate tracking-tight">{item.name}</span>
                  </div>
                  <ChevronRight
                    size={14}
                    className={`shrink-0 transition-transform duration-200 ${
                      isExpanded ? 'rotate-90 text-slate-600 dark:text-slate-300' : 'text-slate-400'
                    }`}
                  />
                </button>

                <div
                  className={`overflow-hidden transition-all duration-200 ease-in-out ${
                    isExpanded ? 'max-h-[700px] opacity-100' : 'max-h-0 opacity-0'
                  }`}
                >
                  <div className="pl-4 ml-5 border-l border-slate-200/80 dark:border-white/10 space-y-0.5 py-1">
                    {item.subItems.map((sub) => {
                      const isActive = activeModuleName === item.name && activePageName === sub.name;
                      return (
                        <Link
                          key={sub.name}
                          to={sub.path || '#'}
                          className={`relative flex items-center py-2 px-3 rounded-xl text-[13.5px] transition-all duration-150 ${
                            isActive
                              ? 'bg-red-50/90 dark:bg-brand-red/15 text-brand-red font-semibold shadow-2xs'
                              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50/80 dark:hover:bg-white/5 font-medium'
                          }`}
                        >
                          {isActive && (
                            <span className="absolute left-1 top-2 bottom-2 w-1 bg-brand-red rounded-full" />
                          )}
                          <span className={`truncate ${isActive ? 'pl-1.5' : ''}`}>{sub.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </nav>

        {/* User Profile Footer */}
        <div className={`border-t border-slate-100 dark:border-white/10 shrink-0 ${isCollapsed ? 'p-2 flex justify-center' : 'p-3'}`}>
          <Link
            to={`${basePath}/profile`}
            className={`flex items-center rounded-xl hover:bg-slate-50 dark:hover:bg-white/5 transition-colors ${
              isCollapsed ? 'justify-center p-1' : 'gap-3 px-2.5 py-2'
            }`}
            title="View Profile & MFA"
          >
            <div className="relative w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/10 border border-slate-200/80 dark:border-white/10 flex items-center justify-center text-slate-700 dark:text-white font-mono font-bold text-xs shrink-0 overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt="User Avatar" className="w-full h-full object-cover" />
              ) : (
                userInitials
              )}
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full ring-2 ring-white dark:ring-[#14161B]" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] font-bold text-slate-900 dark:text-white truncate leading-tight">
                  {displayName}
                </p>
                <p className="text-[11px] font-mono text-slate-500 dark:text-slate-400 truncate mt-0.5 uppercase tracking-wide">
                  {primaryRoleLabel}
                </p>
              </div>
            )}
          </Link>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden bg-[#F9FAFB] dark:bg-[#0F1115]">
        {/* Sticky Frosted-Glass EdgeStone Topbar */}
        <header className="sticky top-0 z-20 flex items-center gap-3 sm:gap-5 px-4 sm:px-8 py-3.5 sm:py-4 bg-white/80 dark:bg-[#14161B]/85 backdrop-blur-md border-b border-gray-100 dark:border-white/10 print:hidden">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              className="p-2 lg:hidden text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 rounded-lg transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-slate-800 dark:text-white truncate leading-tight">
                {topbarTitle}
              </h1>
              <div className="hidden sm:flex items-center text-[11.5px] text-slate-400 font-medium mt-0.5 truncate">
                <Link to={basePath} className="hover:text-brand-red transition-colors shrink-0">
                  EdgeStone
                </Link>
                {breadcrumbs?.length > 0 ? (
                  breadcrumbs.map((crumb, index) => {
                    const isLast = index === breadcrumbs.length - 1;
                    return (
                      <React.Fragment key={index}>
                        <ChevronRight size={12} className="mx-1.5 shrink-0 text-slate-300" />
                        {crumb.path && !isLast ? (
                          <Link to={crumb.path} className="hover:text-slate-700 dark:hover:text-slate-200 shrink-0">
                            {crumb.label}
                          </Link>
                        ) : (
                          <span className={isLast ? 'text-brand-red font-semibold truncate' : 'truncate'}>
                            {crumb.label}
                          </span>
                        )}
                      </React.Fragment>
                    );
                  })
                ) : activeModuleName ? (
                  <>
                    <ChevronRight size={12} className="mx-1.5 shrink-0 text-slate-300" />
                    <span className="shrink-0">{activeModuleName}</span>
                    {activePageName && (
                      <>
                        <ChevronRight size={12} className="mx-1.5 shrink-0 text-slate-300" />
                        <span className="text-brand-red font-semibold truncate">{activePageName}</span>
                      </>
                    )}
                  </>
                ) : null}
              </div>
            </div>
          </div>

          {/* Pill Quick-Jump Search */}
          <div className="relative flex-1 max-w-xs xl:max-w-sm hidden md:block ml-2">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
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
              className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 rounded-full text-sm text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-none focus:bg-white dark:focus:bg-[#181A1F] focus:border-brand-red/30 focus:ring-4 focus:ring-brand-red/5 transition-all"
            />
            {isSearchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-[#181A1F] border border-slate-200/80 dark:border-white/10 rounded-xl shadow-xl z-50 py-1.5 overflow-hidden">
                {searchMatches.length === 0 ? (
                  <div className="px-4 py-2.5 text-xs text-slate-400">No matching modules</div>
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
                      className="w-full text-left px-4 py-2 text-xs hover:bg-red-50/70 dark:hover:bg-white/5 flex items-center justify-between transition-colors"
                    >
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{m.name}</span>
                      <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">{m.group}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Topbar Right Action Cluster */}
          <div className="ml-auto flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleGlobalRefresh}
              disabled={isRefreshing}
              className="p-2.5 bg-white dark:bg-[#181A1F] text-slate-500 hover:bg-red-50 hover:text-brand-red shadow-xs border border-gray-100 dark:border-white/10 rounded-full transition-all duration-200 active:scale-95 group disabled:opacity-50"
              title="Refresh Data"
            >
              <RefreshCw
                size={16}
                className={`transition-transform duration-500 ${
                  isRefreshing ? 'animate-spin' : 'group-hover:rotate-180'
                }`}
              />
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsNotificationsOpen(!isNotificationsOpen);
                  setIsProfileOpen(false);
                }}
                className="p-2.5 bg-white dark:bg-[#181A1F] text-slate-500 hover:bg-red-50 hover:text-brand-red shadow-xs border border-gray-100 dark:border-white/10 rounded-full transition-all duration-200 active:scale-95 relative"
                title="Notifications"
              >
                <Bell size={16} />
                {notifications.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-red ring-2 ring-white dark:ring-[#181A1F]" />
                )}
              </button>
              {isNotificationsOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-[#181A1F] border border-slate-200/80 dark:border-white/10 shadow-2xl py-2 z-50 rounded-2xl overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-slate-100 dark:border-white/10 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">Notifications</span>
                    <span className="font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300">
                      {notifications.length} active
                    </span>
                  </div>
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-xs text-slate-400">
                      You&apos;re all caught up! No pending actions.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-white/5">
                      {notifications.map((n, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setIsNotificationsOpen(false);
                            navigate(n.path);
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-red-50/50 dark:hover:bg-white/5 transition-colors"
                        >
                          <div className="text-xs font-semibold text-slate-900 dark:text-white">{n.title}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{n.subtitle}</div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              className="p-2.5 bg-white dark:bg-[#181A1F] text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10 hover:text-slate-900 dark:hover:text-white shadow-xs border border-gray-100 dark:border-white/10 rounded-full transition-all duration-200 active:scale-95"
              title={isDarkMode ? 'Switch to Enterprise Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            <div className="h-5 w-px bg-slate-200/80 dark:bg-white/10 mx-0.5" />

            {/* User Account Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsProfileOpen(!isProfileOpen);
                  setIsNotificationsOpen(false);
                }}
                className="flex items-center gap-2 pl-1.5 pr-2.5 py-1 bg-white dark:bg-[#181A1F] hover:bg-slate-50 dark:hover:bg-white/5 border border-slate-200/80 dark:border-white/10 rounded-full shadow-xs transition-all"
              >
                <div className="w-7 h-7 bg-red-50 dark:bg-brand-red/20 text-brand-red flex items-center justify-center font-mono font-bold text-[11px] rounded-full overflow-hidden">
                  {avatarUrl ? <img src={avatarUrl} alt="User Avatar" className="w-full h-full object-cover" /> : userInitials}
                </div>
                <span className="hidden xl:inline text-xs font-semibold text-slate-700 dark:text-slate-200 max-w-[110px] truncate">
                  {displayName}
                </span>
                <ChevronDown size={13} className="text-slate-400" />
              </button>

              {isProfileOpen && (
                <div className="absolute right-0 mt-2 w-60 bg-white dark:bg-[#181A1F] border border-slate-200/80 dark:border-white/10 shadow-2xl py-1.5 z-50 rounded-2xl overflow-hidden">
                  <div className="px-4 py-3 border-b border-slate-100 dark:border-white/10">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{displayName}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">{userEmail}</p>
                  </div>
                  <div className="py-1">
                    <Link
                      to={`${basePath}/profile`}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 transition-colors"
                      onClick={() => setIsProfileOpen(false)}
                    >
                      <User size={15} className="text-slate-400" />
                      Account &amp; MFA Settings
                    </Link>
                  </div>
                  <div className="border-t border-slate-100 dark:border-white/10 py-1">
                    <button
                      type="button"
                      className="flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-brand-red hover:bg-red-50 dark:hover:bg-brand-red/10 w-full text-left transition-colors"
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

        {/* Scrollable EdgeStone Operational Canvas */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:p-8">
          <div className="max-w-[1600px] mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
