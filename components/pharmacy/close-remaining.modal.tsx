'use client';

import { useRef, useState } from 'react';
import { FaExclamationCircle } from 'react-icons/fa';
import { Button, Input, Modal } from '@/components';
import { ButtonVariantEnum } from '@/enum';
import { extractErrorMessage } from '@/helpers/errors';
import { toastPromise } from '@/helpers/toast';
import type { IPrescription } from '@/interfaces';
import { dueItems, hasStillDue, stillDue } from './pharmacy-format';
import { useLivePrescriptions } from './use-open-prescriptions';

interface CloseRemainingModalProps {
  /** Prescriptions whose rest won't be given; null keeps the dialog shut. */
  prescriptions: IPrescription[] | null;
  onClose: () => void;
  /** Runs once anything has been closed, e.g. to refresh the pharmacy queue. */
  onClosed?: () => void;
}

/** Marks everything still due as won't be given, with the reason kept on each medicine. */
export default function CloseRemainingModal({ prescriptions, onClose, onClosed }: CloseRemainingModalProps) {
  const open = Boolean(prescriptions?.length);
  return (
    <Modal open={open} onClose={onClose} title="Close what's still due?">
      {prescriptions && open && (
        <CloseRemainingForm
          key={prescriptions.map((p) => p.id).join()}
          snapshot={prescriptions}
          onClose={onClose}
          onClosed={onClosed}
        />
      )}
    </Modal>
  );
}

function CloseRemainingForm({
  snapshot,
  onClose,
  onClosed,
}: Omit<CloseRemainingModalProps, 'prescriptions'> & { snapshot: IPrescription[] }) {
  const { prescriptions, closeRemaining } = useLivePrescriptions(snapshot);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState<string>();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const due = dueItems(prescriptions);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = reason.trim();
    if (!trimmed) return setReasonError("Give the reason the rest won't be given");
    if (submitting.current || due.length === 0) return;
    submitting.current = true;
    setReasonError(undefined);
    setError(null);
    setBusy(true);
    let closedAny = false;
    let failure: unknown;
    const work = (async () => {
      try {
        for (const p of prescriptions.filter(hasStillDue)) {
          await closeRemaining(p.id, { reason: trimmed });
          closedAny = true;
        }
      } catch (err) {
        failure = err;
        throw err;
      }
    })();
    const outcome = await toastPromise(work, {
      loading: 'Marking as not given…',
      success: 'Rest marked as not given',
      error: "Couldn't mark as not given — retry",
    });
    submitting.current = false;
    setBusy(false);
    if (closedAny) onClosed?.();
    if (outcome.ok) return onClose();
    setError(extractErrorMessage(failure, "Couldn't mark as not given — retry"));
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <p className="text-sm text-ink-muted">
        The rest won&apos;t be given. If it hasn&apos;t been paid for, it comes off the bill.
      </p>

      {due.length === 0 ? (
        <p className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink-muted">
          Nothing is still due.
        </p>
      ) : (
        <ul aria-label="Still due" className="divide-y divide-line rounded-lg border border-line text-sm">
          {due.map((i) => (
            <li key={i.id} className="flex items-center justify-between gap-3 px-3 py-2">
              <span className="text-ink">{i.item?.name ?? i.itemId}</span>
              <span className="shrink-0 text-xs tabular-nums text-ink-muted">{stillDue(i)} still due</span>
            </li>
          ))}
        </ul>
      )}

      <Input
        label="Reason"
        required
        maxLength={255}
        value={reason}
        placeholder="e.g. Out of stock; patient will buy elsewhere"
        error={reasonError}
        onChange={(e) => {
          setReason(e.target.value);
          setReasonError(undefined);
        }}
      />

      {error && (
        <div role="alert" className="flex gap-2 rounded-lg bg-critical-soft px-3 py-2 text-sm text-critical">
          <FaExclamationCircle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant={ButtonVariantEnum.GHOST} onClick={onClose}>
          Keep it due
        </Button>
        <Button type="submit" variant={ButtonVariantEnum.DANGER} loading={busy} disabled={due.length === 0}>
          Won&apos;t be given
        </Button>
      </div>
    </form>
  );
}
