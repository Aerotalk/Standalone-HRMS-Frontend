import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Download, CheckCircle2, RotateCcw, Loader2, FileSpreadsheet, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../../../lib/api';
import { formatCurrency } from '../../../lib/currency';
import PermissionGate from '../../../components/PermissionGate';

export default function PayrollRunDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [run, setRun] = useState<any>(null);
  const [details, setDetails] = useState<any[]>([]);
  const [variances, setVariances] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadData = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [runRes, detailsRes, variancesRes] = await Promise.all([
        api.get(`/hrms/payroll/runs/${id}`, { skipCache: true }),
        api.get(`/hrms/payroll/runs/${id}/details`, { skipCache: true }),
        api.get(`/hrms/payroll/runs/${id}/variances`, { skipCache: true }).catch(() => []),
      ]);
      setRun(runRes);
      setDetails(Array.isArray(detailsRes) ? detailsRes : []);
      setVariances(Array.isArray(variancesRes) ? variancesRes : []);
    } catch (err: any) {
      setError(err?.message || 'Failed to load payroll run details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleDownloadPayslip = async (detailId: string, empCode: string) => {
    try {
      const blob = await api.get(`/hrms/payroll/runs/details/${detailId}/payslip`, {
        responseType: 'blob',
        skipCache: true,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `payslip-${empCode}-${run?.payrollPeriod || 'run'}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to download payslip');
    }
  };

  const handleApprove = async () => {
    if (!id) return;
    setBusy(true);
    try {
      await api.put(`/hrms/payroll/runs/${id}/approve`);
      toast.success('Payroll run approved');
      loadData();
    } catch (err: any) {
      toast.error(err?.message || 'Approval failed');
    } finally {
      setBusy(false);
    }
  };

  const handleReturn = async () => {
    if (!id) return;
    setBusy(true);
    try {
      await api.put(`/hrms/payroll/runs/${id}/return`);
      toast.success('Payroll run returned to Draft');
      loadData();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to return payroll run');
    } finally {
      setBusy(false);
    }
  };

  const handleExportCsv = async () => {
    if (!id) return;
    try {
      const csv = await api.get(`/hrms/payroll/runs/${id}/bank-export`, { responseType: 'text', skipCache: true });
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bank-export-${run?.payrollPeriod || id}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Bank payout CSV exported');
    } catch (err: any) {
      toast.error(err?.message || 'Export failed');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 bg-white dark:bg-[#181a1f] rounded-xl border border-gray-200 dark:border-white/10">
        <Loader2 className="animate-spin text-primary mb-3" size={28} />
        <p className="text-sm text-gray-500">Loading payroll run breakdown...</p>
      </div>
    );
  }

  if (error || !run) {
    return (
      <div className="bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 rounded-xl p-6 text-center text-red-700">
        <AlertCircle className="mx-auto mb-2" size={24} />
        <p className="text-sm font-medium">{error || 'Payroll run not found'}</p>
        <button type="button" onClick={() => navigate(-1)} className="mt-3 px-4 py-1.5 text-xs bg-white border border-red-200 rounded-md">
          Go Back
        </button>
      </div>
    );
  }

  const prevLabel = variances[0]?.previousPeriodLabel || 'Previous Period';
  const currLabel = variances[0]?.currentPeriodLabel || run.payrollPeriod || 'Current Period';

  return (
    <div className="max-w-7xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 rounded-lg border border-gray-200 dark:border-white/10 hover:bg-gray-50 dark:hover:bg-white/5"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Payroll Run — {run.payrollPeriod}
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Status: <span className="font-semibold">{run.status}</span> · Payout: <span className="font-semibold">{run.payoutStatus || 'Unpaid'}</span> · {run.employeeCount ?? details.length} employees
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-gray-300 dark:border-white/15 rounded-md hover:bg-gray-50 dark:hover:bg-white/5"
          >
            <FileSpreadsheet size={14} /> Bank CSV
          </button>
          <PermissionGate permission="hrms.payroll.run">
            {run.status === 'Processed' && (
              <>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleReturn}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-amber-300 text-amber-700 rounded-md hover:bg-amber-50 disabled:opacity-60"
                >
                  <RotateCcw size={14} /> Return to Draft
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleApprove}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-emerald-600 text-white rounded-md hover:bg-emerald-700 disabled:opacity-60"
                >
                  <CheckCircle2 size={14} /> Approve Payroll
                </button>
              </>
            )}
          </PermissionGate>
        </div>
      </div>

      {/* Totals */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#181a1f] p-5 rounded-xl border border-gray-200 dark:border-white/10">
          <p className="text-xs text-gray-500">Total Gross Earnings</p>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{formatCurrency(run.totalGross)}</p>
        </div>
        <div className="bg-white dark:bg-[#181a1f] p-5 rounded-xl border border-gray-200 dark:border-white/10">
          <p className="text-xs text-gray-500">Total Deductions</p>
          <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">{formatCurrency(run.totalDeductions)}</p>
        </div>
        <div className="bg-white dark:bg-[#181a1f] p-5 rounded-xl border border-gray-200 dark:border-white/10">
          <p className="text-xs text-gray-500">Net Disbursement</p>
          <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">{formatCurrency(run.totalNet)}</p>
        </div>
      </div>

      {/* Period Variance Comparison */}
      {variances.length > 0 && (
        <div className="bg-white dark:bg-[#181a1f] rounded-xl border border-gray-200 dark:border-white/10 overflow-hidden">
          <div className="px-5 py-3.5 border-b border-gray-100 dark:border-white/10">
            <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
              Period-over-Period Variance ({prevLabel} vs {currLabel})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-white/5 text-gray-500 uppercase">
                <tr>
                  <th className="px-5 py-2.5">Component</th>
                  <th className="px-5 py-2.5">Previous ({prevLabel})</th>
                  <th className="px-5 py-2.5">Current ({currLabel})</th>
                  <th className="px-5 py-2.5">Difference</th>
                  <th className="px-5 py-2.5">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                {variances.map((v, idx) => (
                  <tr key={idx}>
                    <td className="px-5 py-3 font-medium text-gray-900 dark:text-white">{v.component}</td>
                    <td className="px-5 py-3">{v.previous}</td>
                    <td className="px-5 py-3 font-medium">{v.current}</td>
                    <td className="px-5 py-3 font-semibold">{v.difference}</td>
                    <td className="px-5 py-3 text-gray-500">{v.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Employee-wise Payroll Breakdown */}
      <div className="bg-white dark:bg-[#181a1f] rounded-xl border border-gray-200 dark:border-white/10 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-gray-100 dark:border-white/10">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-white">
            Employee Salary Statement ({details.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 dark:bg-white/5 text-gray-500 uppercase">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3 text-right">Basic</th>
                <th className="px-4 py-3 text-right">HRA</th>
                <th className="px-4 py-3 text-right">Gross</th>
                <th className="px-4 py-3 text-right">Deductions</th>
                <th className="px-4 py-3 text-right">Net Pay</th>
                <th className="px-4 py-3 text-right">Payslip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
              {details.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-gray-400">
                    No employee records processed in this run yet.
                  </td>
                </tr>
              ) : (
                details.map((d) => (
                  <tr key={d.id} className="hover:bg-gray-50/50 dark:hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <div className="font-medium text-gray-900 dark:text-white">{d.employeeName}</div>
                      <div className="text-[11px] text-gray-400">{d.employeeCode}</div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{d.departmentName || '-'}</td>
                    <td className="px-4 py-3 text-right">{formatCurrency(d.basicPay)}</td>
                    <td className="px-4 py-3 text-right">{formatCurrency(d.hra)}</td>
                    <td className="px-4 py-3 text-right font-medium">{formatCurrency(d.gross)}</td>
                    <td className="px-4 py-3 text-right text-red-600">{formatCurrency(d.totalDeductions)}</td>
                    <td className="px-4 py-3 text-right font-bold text-emerald-600">{formatCurrency(d.net)}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDownloadPayslip(d.id, d.employeeCode || 'emp')}
                        className="inline-flex items-center gap-1 text-primary hover:underline font-medium"
                      >
                        <Download size={13} /> PDF
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
