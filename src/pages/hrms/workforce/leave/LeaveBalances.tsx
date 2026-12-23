import { useState, useMemo } from 'react';
import CustomTable from '../../../../components/ui/CustomTable';
import { useLeaveBalances } from '../hooks';
import { Input as CustomInput } from '../../../../components/ui/input';
import { Wallet, Sparkles, Loader2 } from 'lucide-react';
import type { LeaveBalance } from '../types';
import PermissionGate from '../../../../components/PermissionGate';
import { api } from '../../../../lib/api';
import toast from 'react-hot-toast';

export default function LeaveBalances() {
  const [searchTerm, setSearchTerm] = useState('');
  const [initializing, setInitializing] = useState(false);
  const { data, loading, refresh } = useLeaveBalances({ search: searchTerm });

  const filteredData = useMemo(() => {
    const list = (data as LeaveBalance[]) || [];
    const q = searchTerm.trim().toLowerCase();
    if (!q) return list;
    return list.filter((row: LeaveBalance) =>
      (row.employeeName || '').toLowerCase().includes(q) ||
      (row.leaveTypeName || '').toLowerCase().includes(q) ||
      (row.department || '').toLowerCase().includes(q)
    );
  }, [data, searchTerm]);

  const handleInitializeBalances = async () => {
    setInitializing(true);
    try {
      const res = await api.post('/hrms/leave/balances/initialize');
      const count = res?.createdCount ?? 0;
      toast.success(
        count > 0
          ? `Allocated annual leave balances (${count} entries created for ${res?.year || new Date().getFullYear()}).`
          : 'All active employees already have leave balances initialized for this year.'
      );
      refresh();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to initialize leave balances');
    } finally {
      setInitializing(false);
    }
  };

  const columns = useMemo(() => [
    { 
      key: 'employeeName', 
      label: 'Employee', 
      sortable: true,
      render: (_: any, row: LeaveBalance) => (
        <div>
          <div className="font-medium text-gray-900 dark:text-white">{row.employeeName}</div>
          <div className="text-xs text-gray-500">{row.department}</div>
        </div>
      )
    },
    { 
      key: 'leaveTypeName', 
      label: 'Leave Type', 
      sortable: true,
      render: (val: string, row: LeaveBalance) => (
        <div>
          <div className="font-medium text-gray-900 dark:text-white">{val}</div>
          <div className="text-xs text-gray-500">{row.year}</div>
        </div>
      )
    },
    { key: 'openingBalance', label: 'Opening', sortable: true },
    { key: 'granted', label: 'Granted', sortable: true },
    { key: 'availed', label: 'Availed', sortable: true },
    { 
      key: 'available', 
      label: 'Available', 
      sortable: true,
      render: (val: number) => (
        <span className={`font-semibold ${val > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
          {val}
        </span>
      )
    }
  ], []);

  return (
    <div className="flex flex-col h-full bg-white dark:bg-[#181a1f] p-4 lg:p-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Leave Balances</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">View current leave balances for employees</p>
        </div>
        <PermissionGate permission="hrms.attendance.manage">
          <button
            type="button"
            disabled={initializing}
            onClick={handleInitializeBalances}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-primary text-white rounded-sm hover:opacity-90 disabled:opacity-60 shadow-sm"
          >
            {initializing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
            Initialize Annual Balances
          </button>
        </PermissionGate>
      </div>

      <div className="flex items-center gap-4 mb-6">
        <div className="w-72">
          <CustomInput 
            placeholder="Search employee or leave type..." 
            value={searchTerm}
            onChange={(e: any) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="flex-1 min-h-0 border border-gray-200 dark:border-white/10 rounded-sm overflow-hidden flex flex-col">
        <div className="flex-1 overflow-auto custom-scrollbar bg-white dark:bg-[#181a1f]">
          {filteredData.length > 0 ? (
            <CustomTable 
              columns={columns} 
              data={filteredData} 
              loading={loading}
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-500 dark:text-gray-400 py-12">
              <Wallet size={48} className="mb-4 opacity-20" />
              <p className="text-sm font-medium">No leave balances found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
