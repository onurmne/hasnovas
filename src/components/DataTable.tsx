import React from 'react';
import { EmptyState } from './EmptyState';
import { LoadingState } from './LoadingState';

export interface ColumnDef<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: ColumnDef<T>[];
  data: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  emptyTitle?: string;
  emptySubtitle?: string;
  theme?: 'light' | 'dark';
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  loading = false,
  emptyTitle,
  emptySubtitle,
  theme = 'light',
}: DataTableProps<T>) {
  if (loading) {
    return <LoadingState theme={theme} rows={4} />;
  }

  if (data.length === 0) {
    return <EmptyState theme={theme} title={emptyTitle} subtitle={emptySubtitle} />;
  }

  const wrapperClass =
    theme === 'dark'
      ? 'bg-[#111E32] border-white/10 text-white'
      : 'bg-white border-slate-200 text-[#080F1D]';

  const headClass =
    theme === 'dark'
      ? 'bg-[#080F1D]/60 text-[#8292A8] border-white/10'
      : 'bg-[#F5F8FC] text-slate-600 border-slate-200';

  const rowHover =
    theme === 'dark'
      ? 'border-white/5 hover:bg-white/[0.03]'
      : 'border-slate-100 hover:bg-slate-50/80';

  return (
    <div className={`rounded-xl border overflow-hidden ${wrapperClass}`}>
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className={`border-b text-xs font-semibold ${headClass}`}>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`px-4 py-3 whitespace-nowrap ${
                    col.align === 'right'
                      ? 'text-right'
                      : col.align === 'center'
                      ? 'text-center'
                      : 'text-left'
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-transparent text-sm">
            {data.map((row) => (
              <tr key={rowKey(row)} className={`border-b last:border-b-0 transition-colors ${rowHover}`}>
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3.5 align-middle ${
                      col.align === 'right'
                        ? 'text-right'
                        : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'
                    }`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
