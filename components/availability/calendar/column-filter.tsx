'use client';

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { FaFilter } from 'react-icons/fa';

export interface FilterOption {
  value: string;
  label: string;
}

interface ColumnFilterProps {
  /** Column name, e.g. "Staff". */
  label: string;
  options: readonly FilterOption[];
  /** Values to show; empty shows everything. */
  selected: readonly string[];
  onChange: (values: string[]) => void;
  /** For long lists searched on the server; otherwise options are narrowed locally. */
  onSearch?: (term: string) => void;
  /** Render a labelled button (e.g. in a toolbar) instead of the header icon. */
  buttonLabel?: string;
}

const PANEL_WIDTH = 272;
const EDGE = 8;
/** Room for the search box, a few options and the footer; with less below the button the panel opens above it. */
const PANEL_MIN_HEIGHT = 220;

interface PanelPlacement {
  top?: number;
  bottom?: number;
  left: number;
  maxHeight: number;
}

/** Spreadsheet-style column filter: search, tick the values to show, select all or clear. */
export default function ColumnFilter({ label, options, selected, onChange, onSearch, buttonLabel }: ColumnFilterProps) {
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState('');
  const [position, setPosition] = useState<PanelPlacement>({ top: 0, left: 0, maxHeight: 400 });
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const panelId = useId();

  const place = useCallback(() => {
    const rect = trigger.current?.getBoundingClientRect();
    if (!rect) return;
    const below = window.innerHeight - rect.bottom - EDGE;
    const above = rect.top - EDGE;
    const openUp = below < PANEL_MIN_HEIGHT && above > below;
    setPosition({
      ...(openUp ? { bottom: window.innerHeight - rect.top + 4 } : { top: rect.bottom + 4 }),
      left: Math.max(EDGE, Math.min(rect.left, window.innerWidth - PANEL_WIDTH - EDGE)),
      maxHeight: Math.max(160, (openUp ? above : below) - 4),
    });
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setTerm('');
    onSearch?.('');
  }, [onSearch]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: MouseEvent) => {
      const target = event.target as Node;
      if (!panel.current?.contains(target) && !trigger.current?.contains(target)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      close();
      trigger.current?.focus();
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', place);
    window.addEventListener('scroll', place, true);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', place, true);
    };
  }, [open, close, place]);

  const toggleOpen = () => {
    if (open) return close();
    place();
    setOpen(true);
  };

  const chosen = new Set(selected);
  const query = term.trim().toLowerCase();
  const visible = onSearch ? options : options.filter((option) => option.label.toLowerCase().includes(query));
  const allVisibleChosen = visible.length > 0 && visible.every((option) => chosen.has(option.value));
  const active = selected.length > 0;

  const toggleValue = (value: string) =>
    onChange(chosen.has(value) ? selected.filter((item) => item !== value) : [...selected, value]);
  const toggleVisible = () =>
    onChange(
      allVisibleChosen
        ? selected.filter((value) => !visible.some((option) => option.value === value))
        : [...new Set([...selected, ...visible.map((option) => option.value)])],
    );

  return (
    <>
      <button
        ref={trigger}
        type="button"
        onClick={toggleOpen}
        aria-label={`Filter ${label}${active ? ` (${selected.length} selected)` : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        className={
          buttonLabel
            ? `inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                active
                  ? 'border-brand bg-brand-soft text-brand'
                  : 'border-line bg-surface-raised text-ink hover:bg-surface'
              }`
            : `inline-flex items-center gap-1 rounded-md p-1 normal-case transition ${
                active ? 'bg-brand-soft text-brand' : 'text-ink-muted hover:bg-surface-raised hover:text-ink'
              }`
        }
      >
        <FaFilter aria-hidden className="h-3 w-3" />
        {buttonLabel}
        {active && <span className="text-[11px] font-semibold tabular-nums">{selected.length}</span>}
      </button>
      {open &&
        createPortal(
          <div
            ref={panel}
            id={panelId}
            role="dialog"
            aria-label={`Filter ${label}`}
            style={{ ...position, width: PANEL_WIDTH }}
            className="fixed z-50 flex flex-col gap-2 overflow-y-auto rounded-lg border border-line bg-surface-raised p-3 text-sm normal-case tracking-normal text-ink shadow-lg"
          >
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-muted">Filter {label.toLowerCase()}</p>
            <input
              autoFocus
              type="search"
              value={term}
              placeholder={`Search ${label.toLowerCase()}`}
              onChange={(event) => {
                setTerm(event.target.value);
                onSearch?.(event.target.value);
              }}
              className="w-full rounded-lg border border-line px-3 py-1.5 text-sm outline-none focus:border-brand focus:ring-1 focus:ring-brand"
            />
            <label className="flex items-center gap-2 border-b border-line pb-2 font-medium">
              <input
                type="checkbox"
                className="accent-brand"
                checked={allVisibleChosen}
                onChange={toggleVisible}
                disabled={visible.length === 0}
              />
              Select all{query ? ' matches' : ''}
            </label>
            <ul className="max-h-60 min-h-0 overflow-y-auto">
              {visible.map((option) => (
                <li key={option.value}>
                  <label className="flex cursor-pointer items-center gap-2 rounded px-1 py-1 hover:bg-surface">
                    <input
                      type="checkbox"
                      className="accent-brand"
                      checked={chosen.has(option.value)}
                      onChange={() => toggleValue(option.value)}
                    />
                    <span className="truncate">{option.label}</span>
                  </label>
                </li>
              ))}
              {visible.length === 0 && <li className="px-1 py-2 text-xs text-ink-muted">No matches</li>}
            </ul>
            <div className="flex items-center justify-between border-t border-line pt-2">
              <span className="text-xs text-ink-muted">{active ? `${selected.length} selected` : 'Showing all'}</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => onChange([])}
                  disabled={!active}
                  className="text-xs font-medium text-critical hover:opacity-80 disabled:opacity-40"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={close}
                  className="rounded-md bg-primary px-3 py-1 text-xs font-medium text-white hover:bg-primary-hover"
                >
                  Done
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
