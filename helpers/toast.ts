import { toast } from 'sonner';
import { extractErrorMessage } from './errors';

export type ToastOutcome<T> = { ok: true; value: T } | { ok: false };

interface ToastMessages<T> {
  loading: string;
  success: string | ((value: T) => string);
  /** Shown only when the API gives no reason of its own. */
  error: string;
}

/**
 * Shows loading/success/error toasts for a network action and waits for it.
 * Never rejects: callers branch on `ok` (e.g. close a drawer only after a save succeeds).
 * A failure stays on screen until dismissed, so an action that needs redoing is never missed.
 */
export async function toastPromise<T>(work: Promise<T>, messages: ToastMessages<T>): Promise<ToastOutcome<T>> {
  toast.promise(work, {
    loading: messages.loading,
    success: messages.success,
    error: (err: unknown) => ({ message: extractErrorMessage(err, messages.error), duration: Infinity }),
  });
  try {
    return { ok: true, value: await work };
  } catch {
    return { ok: false };
  }
}
