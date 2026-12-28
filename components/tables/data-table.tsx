import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface DataTableColumn<T> {
  key: string;
  header: ReactNode;
  cell: (row: T, index: number) => ReactNode;
  align?: 'left' | 'right' | 'center';
  className?: string;
  headerClassName?: string;
}

interface DataTableProps<T> {
  /** Falsy entries are skipped, so a column can be shown conditionally: `canManage && { ... }`. */
  columns: ReadonlyArray<DataTableColumn<T> | false | null | undefined>;
  rows: readonly T[];
  rowKey: (row: T, index: number) => string;
  /** Rendered instead of the table when there are no rows. */
  empty?: ReactNode;
  /** E.g. a status colour on the row's left edge. */
  rowClassName?: (row: T, index: number) => string | undefined;
  /** Makes rows open something (e.g. a drawer); clicks on buttons, links and inputs inside a row are ignored. */
  onRowClick?: (row: T) => void;
  /** Rows for a <tfoot>, such as totals. */
  footer?: ReactNode;
  /** Screen-reader caption describing the table. */
  caption?: string;
  dense?: boolean;
  className?: string;
}

const ALIGN = { left: 'text-left', right: 'text-right', center: 'text-center' } as const;
const INTERACTIVE = 'a, button, input, select, textarea, label, [role="button"]';

/** The shared list/table layout: muted header, divided rows, horizontal scroll on small screens. */
export default function DataTable<T>({
  columns,
  rows,
  rowKey,
  empty,
  rowClassName,
  onRowClick,
  footer,
  caption,
  dense = false,
  className = '',
}: DataTableProps<T>) {
  if (rows.length === 0 && empty) return <>{empty}</>;
  const visible = columns.filter((column): column is DataTableColumn<T> => Boolean(column));
  const cellPad = dense ? 'px-3 py-2' : 'px-4 py-3';
  const headPad = dense ? 'px-3 py-2' : 'px-4 py-2.5';

  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className="w-full text-left text-sm">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead className="border-b border-line bg-surface text-ink-muted">
          <tr>
            {visible.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={`${headPad} text-xs font-medium uppercase tracking-wide ${ALIGN[column.align ?? 'left']} ${column.headerClassName ?? ''}`}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row, index) => (
            <tr
              key={rowKey(row, index)}
              className={[
                rowClassName?.(row, index),
                onRowClick && 'cursor-pointer hover:bg-brand-soft/40 focus:bg-brand-soft/40 focus:outline-none',
              ]
                .filter(Boolean)
                .join(' ')}
              tabIndex={onRowClick ? 0 : undefined}
              onClick={
                onRowClick
                  ? (event) => {
                      if (!(event.target as HTMLElement).closest(INTERACTIVE)) onRowClick(row);
                    }
                  : undefined
              }
              onKeyDown={
                onRowClick
                  ? (event) => {
                      if (event.key === 'Enter' && event.target === event.currentTarget) onRowClick(row);
                    }
                  : undefined
              }
            >
              {visible.map((column) => (
                <td
                  key={column.key}
                  className={`${cellPad} ${ALIGN[column.align ?? 'left']} ${column.className ?? ''}`}
                >
                  {column.cell(row, index)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {footer && <tfoot className="border-t border-line">{footer}</tfoot>}
      </table>
    </div>
  );
}

interface RowActionProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  danger?: boolean;
}

/** A compact text button for per-row actions such as Edit or Delete. */
export function RowAction({ danger = false, className = '', type = 'button', ...props }: RowActionProps) {
  return (
    <button
      type={type}
      className={`text-xs font-medium disabled:cursor-not-allowed disabled:opacity-50 ${
        danger ? 'text-critical hover:opacity-80' : 'text-primary hover:text-primary-hover'
      } ${className}`}
      {...props}
    />
  );
}
