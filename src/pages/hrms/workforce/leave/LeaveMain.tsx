import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Tabs from '../../../../components/Tabs';
import LeaveApplications from './LeaveApplications';
import LeaveBalances from './LeaveBalances';
import LeaveTypes from './LeaveTypes';
import LeaveSchemes from './LeaveSchemes';
import ApprovalQueue from './ApprovalQueue';
import { usePermissions } from '../../../../hooks/usePermissions';

export default function LeaveMain() {
  const { can } = usePermissions();
  const location = useLocation();
  const navigate = useNavigate();
  const basePath = location.pathname.split('/hrms')[0] || '/companydashboard';
  const canManage = can('hrms.attendance.manage') || can('hrms.leave.approve');

  const tabs = [
    { id: 'applications', label: 'Applications' },
    { id: 'balances', label: 'Balances' },
    ...(canManage ? [
      { id: 'types', label: 'Leave Types' },
      { id: 'schemes', label: 'Leave Schemes' },
      { id: 'approvals', label: 'Approvals' },
    ] : []),
  ];

  const getTabFromPath = () => {
    const seg = location.pathname.split('/leave/')[1]?.split('/')[0];
    if (seg === 'approval-queue') return 'approvals';
    if (seg && tabs.some(t => t.id === seg)) return seg;
    return 'applications';
  };

  const [activeTab, setActiveTab] = useState(getTabFromPath);

  useEffect(() => {
    const next = getTabFromPath();
    if (next !== activeTab) setActiveTab(next);
  }, [location.pathname]);

  const handleChange = (tabId: string) => {
    setActiveTab(tabId);
    navigate(`${basePath}/hrms/workforce/leave/${tabId}`, { replace: true });
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'applications': return <LeaveApplications />;
      case 'balances': return <LeaveBalances />;
      case 'types': return canManage ? <LeaveTypes /> : <LeaveApplications />;
      case 'schemes': return canManage ? <LeaveSchemes /> : <LeaveApplications />;
      case 'approvals': return canManage ? <ApprovalQueue /> : <LeaveApplications />;
      default: return <LeaveApplications />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/10 rounded-sm shadow-sm overflow-hidden">
      <div className="shrink-0 border-b border-gray-200 dark:border-white/10 px-4">
        <Tabs tabs={tabs} activeTab={activeTab} onChange={handleChange} />
      </div>
      <div className="flex-1 overflow-hidden">
        {renderContent()}
      </div>
    </div>
  );
}
