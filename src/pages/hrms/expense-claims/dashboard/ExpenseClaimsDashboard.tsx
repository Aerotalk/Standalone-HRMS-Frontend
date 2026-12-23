import { useState, useEffect } from 'react';
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend
} from 'recharts';
import { CheckCircle, Clock, AlertCircle, FileText, ArrowRight } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { api } from '../../../../lib/api';
import { formatCurrency } from '../../../../lib/currency';
import { Skeleton } from '../../../../components/ui/skeleton';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

export default function ExpenseClaimsDashboard() {
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const basePath = location.pathname.split('/hrms')[0] || '/companydashboard';

  const [claims, setClaims] = useState<any[]>([]);
  // advances variable removed because it's not directly rendered, but used in fetch
  const [kpis, setKpis] = useState([
    { title: 'Total Claims', value: '0', icon: FileText, color: 'text-blue-500' },
    { title: 'Pending Approval', value: '0', icon: Clock, color: 'text-orange-500' },
    { title: 'Approved Amount', value: formatCurrency(0), icon: CheckCircle, color: 'text-green-500' },
    { title: 'Pending Advances', value: '0', icon: AlertCircle, color: 'text-yellow-500' },
  ]);
  const [categoryData, setCategoryData] = useState([
    { name: 'Travel', value: 0 },
    { name: 'Meals', value: 0 },
    { name: 'Office Supplies', value: 0 },
    { name: 'Misc', value: 0 },
  ]);
  const [trendData, setTrendData] = useState<any[]>([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [apiClaims, apiAdvances] = await Promise.all([
        api.get('/hrms/expense-claims/claims').catch(() => []),
        api.get('/hrms/expense-claims/advances').catch(() => [])
      ]);
      
      const validClaims = Array.isArray(apiClaims) ? apiClaims : [];
      const validAdvances = Array.isArray(apiAdvances) ? apiAdvances : [];
      
      setClaims(validClaims);
      // setAdvances(validAdvances); removed unused set

      const totalClaims = validClaims.length;
      const pendingClaims = validClaims.filter(c => ['Draft', 'Pending', 'Submitted'].includes(c.status) || String(c.status || '').includes('Level')).length;
      const approvedAmount = validClaims.filter(c => c.status === 'Approved' || c.status === 'Paid').reduce((acc, c) => acc + (c.approvedAmount || c.totalClaimed || 0), 0);
      const pendingAdvances = validAdvances.filter(a => a.status === 'Pending').length;

      setKpis([
        { title: 'Total Claims', value: totalClaims.toString(), icon: FileText, color: 'text-blue-500' },
        { title: 'Pending Approval', value: pendingClaims.toString(), icon: Clock, color: 'text-orange-500' },
        { title: 'Approved Amount', value: formatCurrency(approvedAmount), icon: CheckCircle, color: 'text-green-500' },
        { title: 'Pending Advances', value: pendingAdvances.toString(), icon: AlertCircle, color: 'text-yellow-500' },
      ]);

      // Real Category grouping based on claim type/category
      const categoryMap = new Map<string, number>();
      validClaims.forEach(c => {
        const catName = c.expenseCategory?.name || c.claimType || 'Uncategorized';
        const amount = c.approvedAmount || c.totalClaimed || 0;
        categoryMap.set(catName, (categoryMap.get(catName) || 0) + amount);
      });
      
      const realCategoryData = Array.from(categoryMap.entries()).map(([name, value]) => ({ name, value }));
      if (realCategoryData.length === 0) {
        realCategoryData.push({ name: 'No Claims', value: 1 });
      }
      setCategoryData(realCategoryData);

      // Real Monthly Trend grouping based on claim creation/submission date
      const trendMap = new Map<string, number>();
      validClaims.forEach(c => {
        const dateStr = c.createdAt || c.submittedAt || c.date;
        if (dateStr) {
          const date = new Date(dateStr);
          const monthName = date.toLocaleString('default', { month: 'short' });
          const amount = c.approvedAmount || c.totalClaimed || 0;
          trendMap.set(monthName, (trendMap.get(monthName) || 0) + amount);
        }
      });
      
      // Sort by chronological order if possible, or just map them
      const realTrendData = Array.from(trendMap.entries()).map(([name, amount]) => ({ name, amount }));
      if (realTrendData.length === 0) {
         // Empty state fallback for chart
         realTrendData.push({ name: 'Current', amount: 0 });
      }
      setTrendData(realTrendData);

    } catch (e) {
      console.error('Failed to load dashboard data', e);
    }
    setLoading(false);
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        {/* KPI cards skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-[#181a1f] p-5 rounded-md border border-gray-200 dark:border-white/5 shadow-sm flex items-center justify-between">
              <div className="space-y-2">
                <Skeleton className="h-3.5 w-28 rounded" />
                <Skeleton className="h-8 w-16 rounded" />
              </div>
              <Skeleton className="h-12 w-12 rounded-full" />
            </div>
          ))}
        </div>
        {/* Chart panels skeleton */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="bg-white dark:bg-[#181a1f] p-5 rounded-md border border-gray-200 dark:border-white/5 shadow-sm space-y-4">
              <Skeleton className="h-5 w-40 rounded" />
              <div className="h-64 flex items-end gap-3 pt-4">
                {[...Array(i === 0 ? 4 : 6)].map((_, j) => (
                  <Skeleton
                    key={j}
                    className="flex-1 rounded-t"
                    style={{ height: `${40 + Math.sin(j * 1.2) * 30 + 40}%`, opacity: 1 - j * 0.05 }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
        {/* Recent claims table skeleton */}
        <div className="bg-white dark:bg-[#181a1f] rounded-md border border-gray-200 dark:border-white/5 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-200 dark:border-white/5 flex justify-between items-center">
            <Skeleton className="h-5 w-32 rounded" />
            <Skeleton className="h-4 w-16 rounded" />
          </div>
          <div className="divide-y divide-gray-100 dark:divide-white/5">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex gap-8 px-5 py-3.5" style={{ opacity: 1 - i * 0.15 }}>
                <Skeleton className="h-4 w-20 rounded" />
                <Skeleton className="h-4 w-36 rounded" />
                <Skeleton className="h-4 w-16 rounded" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 h-full overflow-y-auto">
      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, idx) => (
          <div key={idx} className="bg-white dark:bg-[#181a1f] p-5 rounded-md border border-gray-200 dark:border-white/5 shadow-sm flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{kpi.title}</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{kpi.value}</h3>
            </div>
            <div className={`p-3 rounded-full bg-gray-50 dark:bg-white/5 ${kpi.color}`}>
              <kpi.icon size={24} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <div className="bg-white dark:bg-[#181a1f] p-5 rounded-md border border-gray-200 dark:border-white/5 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Category Breakdown</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Trend */}
        <div className="bg-white dark:bg-[#181a1f] p-5 rounded-md border border-gray-200 dark:border-white/5 shadow-sm">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Monthly Spend Trend</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="name" stroke="#888" fontSize={12} />
                <YAxis stroke="#888" fontSize={12} />
                <RechartsTooltip />
                <Bar dataKey="amount" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
      
      {/* Recent Claims Widget */}
      <div className="bg-white dark:bg-[#181a1f] rounded-md border border-gray-200 dark:border-white/5 shadow-sm overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-200 dark:border-white/5 flex justify-between items-center">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">Recent Claims</h3>
          <button 
            onClick={() => navigate(`${basePath}/hrms/expense-claims/claims`)}
            className="text-sm text-primary dark:text-secondary font-medium flex items-center"
          >
            View All <ArrowRight size={16} className="ml-1" />
          </button>
        </div>
        <div className="p-0">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-gray-500 uppercase bg-gray-50 dark:bg-white/5">
              <tr>
                <th className="px-5 py-3">Claim No</th>
                <th className="px-5 py-3">Employee</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {claims.slice(0, 5).map((clm, i) => (
                <tr key={i} className="border-b border-gray-200 dark:border-white/5 last:border-0 hover:bg-gray-50 dark:hover:bg-white/5">
                  <td className="px-5 py-3 font-medium text-gray-900 dark:text-white">{clm.claimNo || `CLM-${clm.id?.slice(0, 4)}`}</td>
                  <td className="px-5 py-3 text-gray-500 dark:text-gray-400">{clm.employeeName || (clm.employee?.firstName ? `${clm.employee.firstName} ${clm.employee.lastName || ''}`.trim() : 'Unknown Employee')}</td>
                  <td className="px-5 py-3 text-gray-900 dark:text-white">{formatCurrency(clm.totalClaimed || 0, clm.currency || 'INR')}</td>
                  <td className="px-5 py-3">
                    <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs rounded-full dark:bg-yellow-900/30 dark:text-yellow-400">{clm.status || 'Pending'}</span>
                  </td>
                </tr>
              ))}
              {claims.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-5 py-8 text-center text-gray-500">No recent claims found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
