import { CheckCircle2, Circle, Send, Download } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import { api } from '../../../../lib/api';
import { formatCurrency } from '../../../../lib/currency';
import toast from 'react-hot-toast';

interface Props {
  readOnly?: boolean;
  runId?: string | null;
}

export default function PayoutTab({ readOnly, runId }: Props) {
  const [totalNet, setTotalNet] = useState(0);
  const [runStatus, setRunStatus] = useState('');
  const [payoutStatus, setPayoutStatus] = useState('');
  const [published, setPublished] = useState(false);
  const [updating, setUpdating] = useState(false);

  const loadRun = useCallback(() => {
    if (!runId) return;
    api.get(`/hrms/payroll/runs/${runId}`, { skipCache: true })
      .then(res => {
        const data = res.data || res;
        setTotalNet(data.totalNet || 0);
        setRunStatus(data.status || '');
        setPayoutStatus(data.payoutStatus || '');
      })
      .catch(err => console.error(err));
  }, [runId]);

  useEffect(() => {
    loadRun();
  }, [loadRun]);

  const isPaid = payoutStatus.toLowerCase() === 'paid' || runStatus.toLowerCase() === 'paid';
  const isApproved = runStatus.toLowerCase() === 'approved' || isPaid;

  const steps = [
    { id: 1, title: 'Payroll Batch Created', desc: 'Batch ID: ' + (runId ? runId.split('-')[0].toUpperCase() : 'N/A'), status: runId ? 'completed' : 'pending', date: runId ? 'Ready' : '--' },
    { id: 2, title: 'Bank Transfer File Generated', desc: 'Ready for upload to corporate banking portal', status: runId ? 'completed' : 'pending', date: runId ? 'Available' : '--' },
    { id: 3, title: 'Bank Transfer Status', desc: isPaid ? 'Transfer confirmed as Paid' : (payoutStatus === 'Failed' ? 'Transfer marked Failed — retry or reconfirm' : 'Awaiting confirmation from bank'), status: isPaid ? 'completed' : 'current', date: isPaid ? 'Paid' : '--' },
    { id: 4, title: 'Payslip Generation', desc: 'PDF payslips available on demand for processed employees', status: isApproved || isPaid ? 'completed' : 'pending', date: isApproved || isPaid ? 'Ready' : '--' },
    { id: 5, title: 'Publish Payslips', desc: published || isPaid ? 'Published to employee My Payslips portal' : 'Confirm payout to publish payslips to employees', status: published || isPaid ? 'completed' : (isApproved ? 'current' : 'pending'), date: published || isPaid ? 'Published' : '--' },
  ];

  const handlePayoutStatus = async (status: 'Paid' | 'Failed') => {
    if (!runId) return;
    setUpdating(true);
    try {
      await api.put(`/hrms/payroll/runs/${runId}/payout`, { payoutStatus: status });
      toast.success(status === 'Paid' ? 'Transfer confirmed successfully.' : 'Payout marked as failed.');
      loadRun();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to update payout status.');
    } finally {
      setUpdating(false);
    }
  };

  const handlePublishPayslips = async () => {
    if (!runId) return;
    setUpdating(true);
    try {
      if (!isPaid) {
        await api.put(`/hrms/payroll/runs/${runId}/payout`, { payoutStatus: 'Paid' });
      }
      setPublished(true);
      toast.success('Payslips are now published and visible under Employee My Payslips.');
      loadRun();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to publish payslips.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Payout Workflow</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Track the status of the final payout and payslip publishing.</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-medium text-gray-500">Total Payout</p>
          <p className="text-xl font-bold text-primary dark:text-secondary">{formatCurrency(totalNet)}</p>
        </div>
      </div>

      <div className="bg-white dark:bg-[#181a1f] border border-gray-200 dark:border-white/10 rounded-sm p-6">
        <div className="relative">
          <div className="absolute left-3.5 top-2 bottom-2 w-0.5 bg-gray-200 dark:bg-white/10"></div>

          <div className="space-y-8">
            {steps.map((step) => (
              <div key={step.id} className="relative pl-10">
                <div className="absolute left-0 top-1">
                  {step.status === 'completed' ? (
                    <CheckCircle2 size={28} className="text-green-500 bg-white dark:bg-[#181a1f]" />
                  ) : step.status === 'current' ? (
                    <div className="w-7 h-7 rounded-full border-4 border-primary bg-white dark:bg-[#181a1f] flex items-center justify-center">
                      <div className="w-2.5 h-2.5 rounded-full bg-primary"></div>
                    </div>
                  ) : (
                    <Circle size={28} className="text-gray-300 dark:text-gray-600 bg-white dark:bg-[#181a1f]" />
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div>
                    <h3 className={`font-semibold ${step.status === 'pending' ? 'text-gray-500' : 'text-gray-900 dark:text-white'}`}>
                      {step.title}
                    </h3>
                    <p className={`text-sm mt-1 ${step.status === 'pending' ? 'text-gray-400' : 'text-gray-600 dark:text-gray-400'}`}>
                      {step.desc}
                    </p>
                  </div>
                  <div className="text-xs font-medium text-gray-500 shrink-0">
                    {step.date}
                  </div>
                </div>

                {step.status === 'current' && !readOnly && step.id === 3 && (
                  <div className="mt-4 flex gap-3">
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handlePayoutStatus('Failed')}
                      className="px-4 py-2 bg-gray-100 dark:bg-white/5 text-gray-700 dark:text-gray-300 rounded-sm text-sm font-medium hover:bg-gray-200 dark:hover:bg-white/10 transition-colors disabled:opacity-50"
                    >
                      Mark as Failed
                    </button>
                    <button
                      type="button"
                      disabled={updating}
                      onClick={() => handlePayoutStatus('Paid')}
                      className="px-4 py-2 bg-primary text-white rounded-sm text-sm font-medium hover:opacity-90 transition-colors disabled:opacity-50"
                    >
                      Confirm Transfer Success
                    </button>
                  </div>
                )}

                {step.id === 2 && runId && (
                  <div className="mt-3">
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          const blob = await api.get(`/hrms/payroll/runs/${runId}/bank-export`, { responseType: 'blob' });
                          const url = window.URL.createObjectURL(blob as any);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `bank-export-${runId}.csv`;
                          document.body.appendChild(a);
                          a.click();
                          document.body.removeChild(a);
                          window.URL.revokeObjectURL(url);
                        } catch (err: any) {
                          toast.error(err?.message || 'Failed to download bank export.');
                        }
                      }}
                      className="flex items-center gap-2 text-sm text-primary dark:text-secondary font-medium hover:underline"
                    >
                      <Download size={14} /> Download Bank File (.csv)
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {!readOnly && (
        <div className="pt-6 border-t border-gray-200 dark:border-white/10 flex justify-end">
          <button
            type="button"
            disabled={!runId || updating || (!isApproved && !isPaid)}
            onClick={handlePublishPayslips}
            className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-sm font-medium text-sm hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={16} />
            {published || isPaid ? 'Payslips Published' : 'Publish All Payslips'}
          </button>
        </div>
      )}
    </div>
  );
}
