'use client';

import { useState } from 'react';
import { Button, Drawer, Input } from '@/components';
import { minimumPayload } from '@/components/billing/billing-format';
import MinimumPriceInput from '@/components/inputs/minimum-price-input';
import { ButtonVariantEnum } from '@/enum';
import type { IPriceListItem, IUpdatePricingDto } from '@/interfaces';
import { categoryLabel, KIND_LABEL } from './price-list-format';

interface PricingDrawerProps {
  item: IPriceListItem | null;
  onClose: () => void;
  /** Resolves true when the new price was saved. */
  onSave: (item: IPriceListItem, dto: IUpdatePricingDto) => Promise<boolean>;
}

/** Sets a catalogue item's price and the lowest price billing may discount it to. */
export default function PricingDrawer({ item, onClose, onSave }: PricingDrawerProps) {
  return (
    <Drawer open={Boolean(item)} onClose={onClose} title={item ? `Price · ${item.name}` : 'Price'} width="w-125">
      {item && <PricingForm key={item.id} item={item} onClose={onClose} onSave={onSave} />}
    </Drawer>
  );
}

function PricingForm({ item, onClose, onSave }: { item: IPriceListItem } & Omit<PricingDrawerProps, 'item'>) {
  const [price, setPrice] = useState(String(item.price));
  const [minimum, setMinimum] = useState(item.minPrice != null ? String(item.minPrice) : '');
  const [busy, setBusy] = useState(false);

  const priceValue = Number(price);
  const priceValid = price.trim() !== '' && Number.isInteger(priceValue) && priceValue >= 0;
  const minimumValid =
    minimum.trim() === '' ||
    (Number.isInteger(Number(minimum)) && Number(minimum) >= 0 && Number(minimum) <= priceValue);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!priceValid || !minimumValid) return;
    setBusy(true);
    const saved = await onSave(item, { price: priceValue, minPrice: minimumPayload(minimum) });
    setBusy(false);
    if (saved) onClose();
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <dl className="grid grid-cols-3 gap-3 rounded-lg border border-line bg-surface px-4 py-3 text-sm">
        <div>
          <dt className="text-xs text-ink-muted">Type</dt>
          <dd className="font-medium text-ink">{KIND_LABEL[item.kind]}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-muted">Category</dt>
          <dd className="font-medium text-ink">{categoryLabel(item.kind, item.category)}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-muted">Code</dt>
          <dd className="font-mono text-xs text-ink">{item.code ?? '—'}</dd>
        </div>
      </dl>

      <Input
        label="Price (UGX)"
        type="number"
        min={0}
        required
        value={price}
        onChange={(e) => setPrice(e.target.value)}
        error={price.trim() !== '' && !priceValid ? 'Enter a whole amount of 0 or more' : undefined}
      />
      <MinimumPriceInput price={price} value={minimum} onChange={setMinimum} />
      <p className="text-xs text-ink-muted">
        On an invoice, billing staff can lower this price down to the lowest price, giving a reason. Leave the lowest
        price blank to keep the price fixed.
      </p>

      <div className="flex justify-end gap-2 border-t border-line pt-4">
        <Button type="button" variant={ButtonVariantEnum.GHOST} onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" loading={busy} disabled={!priceValid || !minimumValid}>
          Save price
        </Button>
      </div>
    </form>
  );
}
