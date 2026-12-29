/** Portal roots of open dialogs, in the order they opened. */
const DIALOG_ROOTS = '[data-dialog-root]';

/** True when nothing has opened over this dialog, so Escape on a confirmation leaves the drawer beneath it open. */
export function isTopDialog(root: Element | null): boolean {
  const roots = document.querySelectorAll(DIALOG_ROOTS);
  return root !== null && roots[roots.length - 1] === root;
}

/** Lets the page scroll again once the last open dialog has closed. */
export function releaseScrollLock() {
  if (!document.querySelector(DIALOG_ROOTS)) document.body.style.overflow = '';
}
