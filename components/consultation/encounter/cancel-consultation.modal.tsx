'use client';

import { useState } from 'react';
import { Button, Input, Modal } from '@/components';
import { ButtonVariantEnum } from '@/enum';

interface CancelConsultationModalProps {
  open: boolean;
  patientName?: string;
  /** Resolves true once cancelled; the dialog then closes. */
  onConfirm: (reason: string | undefined) => Promise<boolean>;
  onClose: () => void;
}

/** Confirms cancelling a consultation, with an optional reason kept on the record. */
export default function CancelConsultationModal({
  open,
  patientName,
  onConfirm,
  onClose,
}: CancelConsultationModalProps) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={patientName ? `Cancel ${patientName}'s consultation?` : 'Cancel this consultation?'}
    >
      {open && <CancelConsultationForm onConfirm={onConfirm} onClose={onClose} />}
    </Modal>
  );
}

function CancelConsultationForm({ onConfirm, onClose }: Omit<CancelConsultationModalProps, 'open' | 'patientName'>) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    try {
      if (await onConfirm(reason.trim() || undefined)) onClose();
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <p className="text-sm text-ink-muted">
        Only the consultation is cancelled, not the patient&apos;s visit. A cancelled consultation can&apos;t be edited
        or signed.
      </p>
      <Input
        label="Reason (optional)"
        value={reason}
        maxLength={500}
        placeholder="e.g. Opened for the wrong patient"
        onChange={(e) => setReason(e.target.value)}
      />
      <div className="flex justify-end gap-2">
        <Button type="button" variant={ButtonVariantEnum.GHOST} onClick={onClose}>
          Keep consultation
        </Button>
        <Button type="submit" variant={ButtonVariantEnum.DANGER} loading={busy}>
          Cancel consultation
        </Button>
      </div>
    </form>
  );
}
