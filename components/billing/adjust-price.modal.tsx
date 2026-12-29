'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { FaLock, FaTag } from 'react-icons/fa';
import { Button, Input, Modal } from '@/components';
import { ButtonVariantEnum } from '@/enum';
import { extractErrorMessage } from '@/helpers/errors';
import { ledgerService } from '@/helpers/ledger.service';
import { useLedgerRefresh } from '@/hooks';
import type { IVisitCharge } from '@/interfaces';
import { chargeFloor, maxDiscountPercent } from './billing-format';
import { formatUGX } from '@/helpers/format';

interface AdjustPriceModalProps {
  charge: IVisitCharge | null;
  onClose: () => void;
}

/** Re-prices a pending invoice line: any amount at or above its approved minimum, with a reason. */
export default function AdjustPriceModal({ charge, onClose }: AdjustPriceModalProps) {
  return (
    <Modal open={Boolean(charge)} onClose={onClose} title={charge ? `Adjust ${charge.description}` : 'Adjust price'}>
      {charge && <AdjustPriceForm key={charge.id} charge={charge} onClose={onClose} />}
    </Modal>
  );
}

function AdjustPriceForm({ charge, onClose }: { charge: IVisitCharge; onClose: () => void }) {
  const [price, setPrice] = useState(String(charge.unitPrice));
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const refresh = useLedgerRefresh();

  const floor = chargeFloor(charge);
  const locked = charge.minUnitPrice == null;
  const open = floor === 0;
  const unitPrice = Number(price);
  const valid = price.trim() !== '' && Number.isInteger(unitPrice) && unitPrice >= floor;
  const belowFloor = price.trim() !== '' && unitPrice < floor;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!valid) return;
    if (reason.trim().length < 3) return setError('Give a short reason for the price change');
    setBusy(true);
    setError(null);
    try {
      await ledgerService.adjustChargePrice(charge.id, { unitPrice, reason: reason.trim() });
      await refresh();
      toast.success('Price adjusted');
      onClose();
    } catch (err) {
      setError(extractErrorMessage(err, "Couldn't adjust the price — retry"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <dl className="grid grid-cols-3 gap-3 rounded-lg border border-line bg-surface px-4 py-3 text-sm">
        <div>
          <dt className="text-xs text-ink-muted">List price</dt>
          <dd className="font-medium tabular-nums text-ink">{formatUGX(charge.listUnitPrice)}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-muted">Lowest allowed</dt>
          <dd className="font-medium tabular-nums text-ink">{formatUGX(floor)}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-muted">Quantity</dt>
          <dd className="font-medium tabular-nums text-ink">{charge.quantity}</dd>
        </div>
      </dl>

      <p className="flex items-center gap-1.5 text-xs text-ink-muted">
        {locked ? (
          <>
            <FaLock aria-hidden /> No discount is approved for this item; the price can only be raised.
          </>
        ) : open ? (
          <>
            <FaTag aria-hidden className="text-normal" /> Any price can be entered; give the reason below.
          </>
        ) : (
          <>
            <FaTag aria-hidden className="text-normal" /> Up to{' '}
            {maxDiscountPercent(charge.listUnitPrice, charge.minUnitPrice)}% off is approved.
          </>
        )}
      </p>

      <Input
        label="Unit price (UGX)"
        type="number"
        min={floor}
        required
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        error={belowFloor ? `Can't go below ${formatUGX(floor)}` : undefined}
      />
      {valid && (
        <p className="text-sm text-ink-muted">
          New line total{' '}
          <span className="font-semibold tabular-nums text-ink">{formatUGX(unitPrice * charge.quantity)}</span>
          {unitPrice < charge.listUnitPrice && (
            <span className="ml-1 text-xs">({maxDiscountPercent(charge.listUnitPrice, unitPrice)}% off)</span>
          )}
        </p>
      )}
      <Input
        label="Reason"
        required
        maxLength={255}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        placeholder="e.g. Approved hardship discount"
      />
      {error && (
        <p role="alert" className="rounded-lg bg-critical-soft px-3 py-2 text-sm text-critical">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant={ButtonVariantEnum.GHOST} onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant={ButtonVariantEnum.PRIMARY} loading={busy} disabled={!valid}>
          Save price
        </Button>
      </div>
    </form>
  );
}
