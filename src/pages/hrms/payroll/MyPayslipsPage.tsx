import { useEffect, useState } from 'react';
import { Download, FileText, Loader2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../../../lib/api';
import { formatCurrency } from '../../../lib/currency';

interface PayslipRow {
  id: string;
  payrollRunId: string;
  payrollPeriod: string;
  runStatus: string;
  payoutStatus: string;
  processedOn: string | null;
  basicPay: number;
  hra: number;
  specialAllowance: number;
  gross: number;
  totalDeductions: number;
  net: number;
  payableDays: number;
  lopDays: number;
}

export default function MyPayslipsPage() {
  const [payslips, setPayslips] = useState<PayslipRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const loadPayslips = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get('/hrms/payroll/my-payslips', { skipCache: true });
      setPayslips(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load your payslips.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayslips();
  }, []);

  const handleDownload = async (slip: PayslipRow) => {
    setDownloadingId(slip.id);
    try {
      const blob = await api.get(`/hrms/payroll/runs/details/${slip.id}/payslip`, {
        responseType: 'blob',
        skipCache: true,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `payslip-${slip.payrollPeriod || slip.id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success(`Payslip for ${slip.payrollPeriod} downloaded`);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to download payslip PDF');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight">My Payslips</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            View your monthly salary summaries and download official PDF payslips.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center h-64 bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/10 rounded-xl">
          <Loader2 className="animate-spin text-primary mb-3" size={28} />
          <p className="text-sm text-gray-500">Loading payslips...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl p-6 text-center text-red-700 dark:text-red-400">
          <AlertCircle className="mx-auto mb-2" size={24} />
          <p className="text-sm font-medium">{error}</p>
        </div>
      ) : payslips.length === 0 ? (
        <div className="bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/10 rounded-xl p-12 text-center">
          <FileText size={36} className="mx-auto text-gray-300 mb-3" />
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">No payslips available yet</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-md mx-auto">
            Your monthly payslips will appear here automatically once HR processes and publishes a payroll run.
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/10 rounded-xl shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-white/5 border-b border-gray-200 dark:border-white/10 text-xs uppercase tracking-wider text-gray-500">
                  <th className="px-5 py-3 font-semibold">Period</th>
                  <th className="px-5 py-3 font-semibold">Payable / LOP</th>
                  <th className="px-5 py-3 font-semibold text-right">Gross</th>
                  <th className="px-5 py-3 font-semibold text-right">Deductions</th>
                  <th className="px-5 py-3 font-semibold text-right">Net Pay</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                {payslips.map((slip) => (
                  <tr key={slip.id} className="hover:bg-gray-50/50 dark:hover:bg-white/[0.02]">
                    <td className="px-5 py-4 font-semibold text-gray-900 dark:text-white">{slip.payrollPeriod}</td>
                    <td className="px-5 py-4 text-gray-600 dark:text-gray-300">
                      {slip.payableDays ?? 0} days{slip.lopDays ? ` (${slip.lopDays} LOP)` : ''}
                    </td>
                    <td className="px-5 py-4 text-right font-medium text-gray-900 dark:text-white">
                      {formatCurrency(slip.gross)}
                    </td>
                    <td className="px-5 py-4 text-right text-red-600 dark:text-red-400">
                      {formatCurrency(slip.totalDeductions)}
                    </td>
                    <td className="px-5 py-4 text-right font-bold text-emerald-600 dark:text-emerald-400">
                      {formatCurrency(slip.net)}
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400">
                        {slip.payoutStatus || slip.runStatus}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        disabled={downloadingId === slip.id}
                        onClick={() => handleDownload(slip)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-primary text-white rounded-md hover:opacity-90 disabled:opacity-60"
                      >
                        {downloadingId === slip.id ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                        Download PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
