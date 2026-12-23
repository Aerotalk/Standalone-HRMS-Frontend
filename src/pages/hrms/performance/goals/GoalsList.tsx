import { useState, useEffect } from 'react';
import CustomTable from '../../../../components/ui/CustomTable';
import TableRowActionMenu from '../../../../components/ui/TableRowActionMenu';
import { Skeleton } from '../../../../components/ui/skeleton';
import { Plus, Search } from 'lucide-react';
import type { Goal } from '../types';
import toast from 'react-hot-toast';
import { performanceService } from '../../../../services/performance.service';
import { usePermissions } from '../../../../hooks/usePermissions';
import { useNavigate, useLocation } from 'react-router-dom';

export default function GoalsList() {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { can } = usePermissions();
  const canManage = can('hrms.performance.manage');
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.split('/hrms')[0] || '/companydashboard';

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const apiGoals = await performanceService.getGoals();
      const fetchedGoals = Array.isArray(apiGoals) ? apiGoals : (apiGoals?.data || []);
      setGoals(fetchedGoals.map((g: any) => ({
          id: g.id,
          title: g.title,
          description: g.description || '',
          employee: {
            id: g.employee?.id || '',
            name: g.employee?.firstName ? `${g.employee.firstName} ${g.employee.lastName || ''}`.trim() : 'Employee',
            designation: g.employee?.designation?.designationName || 'Staff',
            department: g.employee?.department?.departmentName || 'General'
          },
          cycleId: g.cycle?.id || g.cycleId || '',
          category: g.category || 'Strategic',
          weightage: g.weightage ?? 0,
          kpi: g.kpi || '',
          targetValue: g.targetValue ?? 100,
          currentValue: g.currentValue ?? 0,
          unit: g.unit || '%',
          dueDate: g.dueDate || '',
          priority: g.priority || 'Medium',
          status: g.status || 'On Track',
          progress: g.progress || 0
        })));
    } catch (e: any) {
      toast.error(e?.message || 'Failed to load goals');
      setGoals([]);
    }
    setLoading(false);
  };

  const handleDelete = async (goal: Goal) => {
    if (!window.confirm(`Delete goal "${goal.title}"? This will cancel and remove it from active goals.`)) {
      return;
    }
    try {
      await performanceService.deleteGoal(goal.id);
      toast.success('Goal deleted');
      fetchData();
    } catch (e: any) {
      toast.error(e?.message || 'Failed to delete goal');
    }
  };

  const filteredGoals = goals.filter(g => {
    const q = searchTerm.trim().toLowerCase();
    return !q ||
      (g.title || '').toLowerCase().includes(q) ||
      (g.category || '').toLowerCase().includes(q) ||
      (g.employee?.name || '').toLowerCase().includes(q);
  });

  const columns = [
    { key: 'title', label: 'Goal Title' },
    { key: 'employee', label: 'Employee', render: (_: any, row: Goal) => row.employee?.name || 'Employee' },
    { key: 'category', label: 'Category' },
    { key: 'weightage', label: 'Weightage', render: (val: number) => `${val}%` },
    { key: 'priority', label: 'Priority' },
    { 
      key: 'progress', 
      label: 'Progress',
      render: (val: number) => (
        <div className="flex items-center gap-2">
          <div className="w-16 bg-gray-200 dark:bg-white/10 rounded-full h-2 overflow-hidden">
            <div className="bg-green-500 h-full rounded-full" style={{ width: `${Math.min(100, val || 0)}%` }}></div>
          </div>
          <span className="text-xs">{val || 0}%</span>
        </div>
      )
    },
    { key: 'status', label: 'Status' },
    {
      key: 'actions',
      label: 'Actions',
      render: (_: any, row: Goal) => (
        <TableRowActionMenu
          actions={[
            { label: 'View / Edit', onClick: () => navigate(`${basePath}/hrms/performance/goal/${row.id}`) },
            ...(canManage ? [{ label: 'Delete', onClick: () => handleDelete(row), danger: true }] : [])
          ]}
        />
      )
    }
  ];

  if (loading) {
    return <div className="p-4"><Skeleton className="h-64 w-full" /></div>;
  }

  return (
    <div className="h-full flex flex-col bg-white dark:bg-[#181a1f] p-4">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 text-gray-400" size={16} />
            <input 
              type="text" 
              placeholder="Search goals..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-200 dark:border-white/10 rounded-md bg-transparent text-sm w-64 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>
        <button 
          onClick={() => navigate(`${basePath}/hrms/performance/goal/new`)}
          className="flex items-center px-4 py-2 bg-primary text-white text-sm font-medium rounded-md hover:opacity-90 transition-colors"
        >
          <Plus size={16} className="mr-2" />
          Add Goal / KRA
        </button>
      </div>

      <div className="flex-1 overflow-auto">
        <CustomTable columns={columns} data={filteredGoals} />
      </div>
    </div>
  );
}
