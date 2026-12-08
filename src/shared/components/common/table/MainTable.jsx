import React from 'react';
import { EmptyState } from '../../feedback/EmptyState';
import { Pagination } from './Pagination';

function alignmentClass(align) {
  if (align === 'right') return 'text-right';
  if (align === 'center') return 'text-center';
  return 'text-left';
}

/**
 * MainTable - The unified premium table for the admin dashboard.
 * 
 * Props:
 * - columns: Array of { key, label, render, align, width, className }
 * - data: Array of row objects
 * - onRowClick: function(row)
 * - rowKey: string (default 'id')
 * - emptyTitle: string
 * - rowClassName: string or function(row, index) -> string
 * - mobileCards: render stacked cards below the md breakpoint. Per-column `mobile`: 'highlight' (shown top-right), 'full' (full-width line), 'hide'.
 * - pagination: { page, totalPages, pageSize, onPageChange, onPageSizeChange } (optional)
 */
export function MainTable({
  columns = [],
  data = [],
  onRowClick,
  rowKey = 'id',
  emptyTitle = 'No records found',
  rowClassName,
  pagination,
  mobileCards = false,
}) {
  if (!data.length) {
    return (
      <div className="p-10 flex items-center justify-center">
        <EmptyState title={emptyTitle} />
      </div>
    );
  }

  const visible = columns.filter((c) => c.mobile !== 'hide' && (c.label || c.mobile));
  const [head, ...others] = visible;
  const highlight = visible.find((c) => c.mobile === 'highlight');
  const body = others.filter((c) => c !== highlight);
  const cell = (c, row, idx) => (c.render ? c.render(row[c.key], row, idx) : row[c.key]);

  return (
    <>
      {mobileCards && head && (
        <div className="divide-y divide-border/10 md:hidden">
          {data.map((row, idx) => {
            const rKey = row[rowKey] ?? row._id ?? row.id ?? idx;
            return (
              <div
                key={rKey}
                onClick={() => onRowClick && onRowClick(row)}
                className={`px-4 py-3.5 ${onRowClick ? 'cursor-pointer active:bg-text/[0.04]' : ''}`}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">{cell(head, row, idx)}</div>
                  {highlight && <div className="shrink-0 text-right">{cell(highlight, row, idx)}</div>}
                </div>
                <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2.5">
                  {body.map((c) => (
                    <div key={c.key} className={`min-w-0 ${c.mobile === 'full' ? 'col-span-2' : ''}`}>
                      {c.mobile !== 'full' && <p className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-text-muted/60">{c.label}</p>}
                      <div className="mt-0.5 text-[12.5px]">{cell(c, row, idx)}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className={`overflow-x-auto custom-scrollbar ${mobileCards ? 'hidden md:block' : ''}`}>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="text-[10px] font-black uppercase tracking-[0.14em] text-text-muted/40 border-b border-border/10 bg-bg/20">
              {columns.map((col, idx) => (
                <th
                  key={col.key || idx}
                  className={`px-4 py-3 ${alignmentClass(col.align)} ${col.className || ''}`}
                  style={{ width: col.width }}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/8">
            {data.map((row, idx) => {
              const rKey = row[rowKey] ?? row._id ?? row.id ?? idx;
              const defaultHover = 'hover:bg-positive/5 hover:border-l-positive';
              const customClass = typeof rowClassName === 'function' ? rowClassName(row, idx) : (rowClassName || defaultHover);
              const isClickable = !!onRowClick;

              return (
                <tr
                  key={rKey}
                  onClick={() => isClickable && onRowClick(row)}
                  className={`group transition-colors border-l-2 border-transparent ${isClickable ? 'cursor-pointer' : ''} ${customClass}`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3 ${alignmentClass(col.align)}`}
                    >
                      {col.render ? col.render(row[col.key], row, idx) : row[col.key]}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {pagination && (
        <div className="border-t border-border/10">
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            total={pagination.total}
            // Accept both the canonical shape and useTableState's setPage
            onPageChange={pagination.onPageChange ?? pagination.setPage}
            pageSize={pagination.pageSize}
            onPageSizeChange={pagination.onPageSizeChange}
          />
        </div>
      )}
    </>
  );
}
