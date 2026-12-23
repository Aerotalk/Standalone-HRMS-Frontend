import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Tabs from '../../../../components/Tabs';
import DailyAttendance from './DailyAttendance';
import Exceptions from './Exceptions';
import Regularization from './Regularization';
import Permissions from './Permissions';
import { usePermissions } from '../../../../hooks/usePermissions';

export default function AttendanceMain() {
  const { can } = usePermissions();
  const location = useLocation();
  const navigate = useNavigate();
  const basePath = location.pathname.split('/hrms')[0] || '/companydashboard';
  const canManage = can('hrms.attendance.manage');

  const tabs = [
    { id: 'daily', label: 'Daily Attendance' },
    ...(canManage ? [{ id: 'exceptions', label: 'Exceptions' }] : []),
    { id: 'regularization', label: 'Regularization' },
    { id: 'permissions', label: 'Permissions' },
  ];

  const getTabFromPath = () => {
    const seg = location.pathname.split('/attendance/')[1]?.split('/')[0];
    if (seg && tabs.some(t => t.id === seg)) return seg;
    return 'daily';
  };

  const [activeTab, setActiveTab] = useState(getTabFromPath);

  useEffect(() => {
    const next = getTabFromPath();
    if (next !== activeTab) setActiveTab(next);
  }, [location.pathname]);

  const handleChange = (tabId: string) => {
    setActiveTab(tabId);
    navigate(`${basePath}/hrms/workforce/attendance/${tabId}`, { replace: true });
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'daily': return <DailyAttendance />;
      case 'exceptions': return canManage ? <Exceptions /> : <DailyAttendance />;
      case 'regularization': return <Regularization />;
      case 'permissions': return <Permissions />;
      default: return <DailyAttendance />;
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
