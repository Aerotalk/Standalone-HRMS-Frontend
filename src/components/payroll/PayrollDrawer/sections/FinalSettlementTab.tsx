import { useFormContext, useFieldArray } from 'react-hook-form';
import { FormSection, FormGrid } from '../../../ui/FormLayout';
import { Input } from '../../../ui/input';
import type { PayrollFormValues } from '../validators/payrollValidation';
import { Calculator, Plus, Trash2 } from 'lucide-react';
import { formStyles } from '../../../ui/form-styles';
import CustomDatePicker from '../../../ui/CustomDatePicker';
import { formatCurrency } from '../../../../lib/currency';

interface Props {
  readOnly?: boolean;
}

export default function FinalSettlementTab({ readOnly }: Props) {
  const { register, control, watch, formState: { errors } } = useFormContext<PayrollFormValues>();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'finalSettlement.items',
  });

  const watchedItems = watch('finalSettlement.items') || [];
  const netSettlement = watchedItems.reduce((sum, item) => {
    const val = Number(String(item?.amount || '0').replace(/[^0-9.-]+/g, '')) || 0;
    return sum + val;
  }, 0);

  return (
    <div className="space-y-6">
      <FormSection title="Final Settlement" description="Process full and final (FnF) settlement for exiting employees.">
        <FormGrid>
          <div className="space-y-2">
            <label className={formStyles.label}>
              Employee *
            </label>
            <Input
              {...register('finalSettlement.employee')}
              placeholder="Search exiting employee..."
              disabled={readOnly}
              className={errors.finalSettlement?.employee ? 'border-red-500' : ''}
            />
            {errors.finalSettlement?.employee && (
              <p className="text-xs text-red-500">{errors.finalSettlement.employee.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className={formStyles.label}>
              Settlement Date *
            </label>
            <CustomDatePicker
              name="finalSettlement.settlementDate"
              disabled={readOnly}
            />
          </div>

          <div className="space-y-2">
            <label className={formStyles.label}>
              Last Working Date *
            </label>
            <CustomDatePicker
              name="finalSettlement.lastWorkingDate"
              disabled={readOnly}
            />
          </div>
        </FormGrid>
      </FormSection>

      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-medium text-gray-900 dark:text-white flex items-center gap-2">
            <Calculator size={16} className="text-gray-500" /> Settlement Line Items
          </h3>
          {!readOnly && (
            <button
              type="button"
              onClick={() => append({ itemType: 'Leave Encashment', amount: '0', remarks: '' } as any)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-primary/10 text-primary rounded-md hover:bg-primary/20 transition-colors"
            >
              <Plus size={14} /> Add Settlement Item
            </button>
          )}
        </div>
        <div className="border border-gray-200 dark:border-white/10 rounded-sm overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 dark:bg-white/[0.02] border-b border-gray-200 dark:border-white/10 text-gray-500 dark:text-gray-400 font-medium">
              <tr>
                <th className="px-4 py-3">Item Type</th>
                <th className="px-4 py-3">Description / Remarks</th>
                <th className="px-4 py-3 text-right">Amount (₹)</th>
                {!readOnly && <th className="px-4 py-3 w-12"></th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5 bg-white dark:bg-[#181a1f]">
              {fields.length === 0 ? (
                <tr>
                  <td colSpan={readOnly ? 3 : 4} className="px-4 py-6 text-center text-gray-500 text-xs">
                    No settlement items added yet. Click &ldquo;Add Settlement Item&rdquo; to include Leave Encashment, Gratuity, Notice Period Recovery, or Loan deductions (use negative values for recoveries).
                  </td>
                </tr>
              ) : (
                fields.map((field, index) => (
                  <tr key={field.id}>
                    <td className="px-4 py-2">
                      <Input
                        {...register(`finalSettlement.items.${index}.itemType` as const)}
                        placeholder="e.g., Leave Encashment"
                        disabled={readOnly}
                      />
                    </td>
                    <td className="px-4 py-2">
                      <Input
                        {...register(`finalSettlement.items.${index}.remarks` as any)}
                        placeholder="Calculation notes"
                        disabled={readOnly}
                      />
                    </td>
                    <td className="px-4 py-2">
                      <Input
                        {...register(`finalSettlement.items.${index}.amount` as const)}
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        disabled={readOnly}
                        className="text-right"
                      />
                    </td>
                    {!readOnly && (
                      <td className="px-4 py-2 text-right">
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="p-1.5 text-gray-400 hover:text-red-600 transition-colors"
                          title="Remove item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </td>
                    )}
                  </tr>
                ))
              )}
              <tr className="bg-gray-50 dark:bg-white/[0.02]">
                <td colSpan={2} className="px-4 py-4 font-bold text-gray-900 dark:text-white text-right">Net Settlement Amount</td>
                <td className="px-4 py-4 text-right font-bold text-primary dark:text-secondary text-lg">{formatCurrency(netSettlement)}</td>
                {!readOnly && <td></td>}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
