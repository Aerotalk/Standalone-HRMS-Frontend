import React from 'react';
import { ArrowUpDown } from 'lucide-react';

interface Column {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (val: any, row: any) => React.ReactNode;
}

interface CustomTableProps {
  columns: Column[];
  data: any[];
  onRowClick?: (row: any) => void;
  sortColumn?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (column: string, direction: 'asc' | 'desc') => void;
  loading?: boolean;
}

export default function CustomTable({
  columns,
  data,
  onRowClick,
  sortColumn,
  sortDirection,
  onSort,
  loading,
}: CustomTableProps) {
  const handleSort = (column: string) => {
    if (!onSort) return;
    if (sortColumn === column) {
      onSort(column, sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      onSort(column, 'asc');
    }
  };

  return (
    <div className="overflow-x-auto es-table-scrollbar rounded-xl border border-slate-200/80 dark:border-white/10 bg-white dark:bg-[#181A1F] shadow-[0_1px_3px_rgba(0,0,0,0.03)]">
      <table className="w-full text-left border-collapse">
        <thead className="bg-slate-50/80 dark:bg-white/[0.03] text-slate-500 dark:text-slate-400 text-[11px] font-semibold uppercase tracking-wider sticky top-0 z-10 border-b border-slate-200/80 dark:border-white/10">
          <tr>
            {columns.map((col, index) => (
              <th
                key={index}
                className={`px-4 py-3 font-semibold whitespace-nowrap ${
                  col.sortable && onSort ? 'cursor-pointer hover:bg-slate-100/80 dark:hover:bg-white/5' : ''
                }`}
                onClick={() => col.sortable && handleSort(col.key)}
              >
                <div className="flex items-center gap-1.5">
                  {col.label}
                  {col.sortable && onSort && (
                    <ArrowUpDown
                      size={12}
                      className={sortColumn === col.key ? 'text-brand-red' : 'opacity-40'}
                    />
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-white/5 text-[13.5px]">
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center text-xs text-slate-400">
                Loading records...
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-4 py-10 text-center text-xs text-slate-400">
                No records found
              </td>
            </tr>
          ) : (
            data.map((row, i) => (
              <tr
                key={row.id || i}
                className={`transition-colors duration-150 group ${
                  onRowClick
                    ? 'cursor-pointer hover:bg-slate-50/80 dark:hover:bg-white/[0.03]'
                    : 'hover:bg-slate-50/70 dark:hover:bg-white/[0.02]'
                }`}
                onClick={() => onRowClick && onRowClick(row)}
              >
                {columns.map((col, j) => (
                  <td key={j} className="px-4 py-3.5 text-slate-700 dark:text-slate-200">
                    {col.render ? col.render(row[col.key], row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
