'use client';

import { useEffect, type RefObject } from 'react';
import { isTopDialog } from '@/components/modals/top-dialog';

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'summary',
  '[tabindex]',
].join(',');

const focusables = (container: HTMLElement) =>
  Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (element) => element.tabIndex >= 0 && element.getClientRects().length > 0,
  );

/**
 * While active, moves focus into the container (to `data-autofocus` if set) and keeps Tab and Shift+Tab inside it,
 * unless another dialog has opened on top. `scope` traps an ancestor instead, e.g. the shared Modal's dialog.
 */
export function useFocusTrap(ref: RefObject<HTMLElement | null>, active: boolean, scope?: string) {
  useEffect(() => {
    const inner = ref.current;
    if (!active || !inner) return;
    const container = (scope ? inner.closest<HTMLElement>(scope) : null) ?? inner;
    if (!container.contains(document.activeElement)) {
      const preferred = container.querySelector<HTMLElement>('[data-autofocus]');
      (preferred ?? focusables(container)[0] ?? container).focus();
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const root = container.closest('[data-dialog-root]');
      if (root && !isTopDialog(root)) return;
      const items = focusables(container);
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) {
        event.preventDefault();
        return;
      }
      const current = document.activeElement;
      const outside = !container.contains(current);
      if (event.shiftKey && (outside || current === first)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (outside || current === last)) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [ref, active, scope]);
}
