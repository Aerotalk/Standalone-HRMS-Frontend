import { useState, useEffect } from 'react';
import CustomTable from '../../../../components/ui/CustomTable';
import TableRowActionMenu from '../../../../components/ui/TableRowActionMenu';
import { Skeleton } from '../../../../components/ui/skeleton';
import { Plus, Search } from 'lucide-react';
import type { ExpenseAdvance } from '../../../../types/expense-claims.types';
import toast from 'react-hot-toast';
import { api } from '../../../../lib/api';
import { formatCurrency } from '../../../../lib/currency';
import { usePermissions } from '../../../../hooks/usePermissions';
import { useNavigate, useLocation } from 'react-router-dom';

export default function AdvancesMain() {
  const [advances, setAdvances] = useState<ExpenseAdvance[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const { can } = usePermissions();
  const canApprove = can('hrms.expense_claims.approve') || can('hrms.expense_claims.manage');
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.split('/hrms')[0] || '/companydashboard';

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const apiAdvances = await api.get('/hrms/expense-claims/advances');
      let data: ExpenseAdvance[] = [];
      if (Array.isArray(apiAdvances)) {
        data = apiAdvances.map((a: any) => ({
          id: a.id,
          advanceNo: a.advanceNo || `ADV-${a.id.slice(0, 4)}`,
          employeeId: a.employeeName || (a.employee?.firstName ? `${a.employee.firstName} ${a.employee.lastName || ''}`.trim() : (a.employeeId || 'Unknown')),
          tripOrProject: a.tripOrProject || '',
          amount: a.amount || 0,
          currency: a.currency || 'INR',
          requestedDate: a.requestedDate || a.createdAt,
          requiredDate: a.requiredDate || a.createdAt,
          status: a.status || 'Pending',
          disbursed: a.disbursed ?? false,
          outstandingBalance: a.outstandingBalance || a.amount || 0,
          purpose: a.purpose || '',
          createdAt: a.createdAt,
          updatedAt: a.updatedAt
        }));
      }
      setAdvances(data);
    } catch (e) {
      toast.error('Failed to load advances');
      setAdvances([]);
    }
    setLoading(false);
  };

  const handleDisburse = async (id: string) => {
    try {
      await api.put(`/hrms/expense-claims/advances/${id}/disburse`);
      toast.success('Advance marked as disbursed');
      fetchData();
    } catch (e) {
      toast.error('Error disbursing advance');
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await api.put(`/hrms/expense-claims/advances/${id}/approve`);
      toast.success('Advance approved');
      fetchData();
    } catch (e) {
      toast.error('Error approving advance');
    }
  };

  const filteredAdvances = advances.filter(a => {
    const q = searchTerm.trim().toLowerCase();
    return !q ||
      (a.advanceNo || '').toLowerCase().includes(q) ||
      (a.employeeId || '').toLowerCase().includes(q) ||
      (a.tripOrProject || '').toLowerCase().includes(q);
  });

  const columns = [
    { key: 'advanceNo', label: 'Advance No' },
    { key: 'employeeId', label: 'Employee' },
    { key: 'tripOrProject', label: 'Trip / Project' },
    { 
      key: 'amount', 
      label: 'Amount',
      render: (val: number, row: any) => formatCurrency(val || 0, row.currency || 'INR')
    },
    { key: 'status', label: 'Status' },
    { key: 'requiredDate', label: 'Required Date', render: (val: string) => val ? new Date(val).toLocaleDateString() : '-' },
    {
      key: 'actions',
      label: 'Actions',
      render: (_: any, row: ExpenseAdvance) => (
        <TableRowActionMenu
          actions={[
            { label: 'View / Edit', onClick: () => navigate(`${basePath}/hrms/expense-claims/advance/${row.id}`) },
            ...(canApprove && row.status === 'Pending' ? [{ label: 'Approve', onClick: () => handleApprove(row.id) }] : []),
            ...(canApprove && row.status === 'Approved' && !row.disbursed ? [{ label: 'Disburse', onClick: () => handleDisburse(row.id) }] : [])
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
              placeholder="Search advances..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 pr-4 py-2 border border-gray-200 dark:border-white/10 rounded-md bg-transparent text-sm w-64 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>
        <button 
          onClick={() => navigate(`${basePath}/hrms/expense-claims/advance/new`)}
          className="flex items-center px-4 py-2 bg-primary text-white text-sm font-medium rounded-md hover:opacity-90 transition-colors"
        >
          <Plus size={16} className="mr-2" />
          Request Advance
        </button>
      </div>

      <div className="flex-1 overflow-auto">
        <CustomTable columns={columns} data={filteredAdvances} />
      </div>
    </div>
  );
}
