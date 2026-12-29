import { FaCheckCircle, FaExclamationCircle } from 'react-icons/fa';

/** A problem the person must fix before going on, so it stays on screen instead of a toast. */
export function FormAlert({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="flex items-start gap-2 rounded-lg border border-critical/30 bg-critical-soft px-3 py-2 text-sm text-critical"
    >
      <FaExclamationCircle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
      <p>{children}</p>
    </div>
  );
}

export function FormNotice({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="status"
      className="flex items-start gap-2 rounded-lg border border-normal/30 bg-normal-soft px-3 py-2 text-sm text-ink"
    >
      <FaCheckCircle aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-normal" />
      <p>{children}</p>
    </div>
  );
}
