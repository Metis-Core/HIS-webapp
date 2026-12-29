'use client';

import { useState } from 'react';
import { FaExclamationTriangle, FaLock, FaTag } from 'react-icons/fa';
import { maxDiscountPercent, minimumForDiscount } from '../billing/billing-format';
import { formatUGX } from '@/helpers/format';
import Input from './input';

interface MinimumPriceInputProps {
  /** The catalogue price as typed in the form. */
  price: string;
  /** The minimum price as typed; blank means the price cannot be discounted. */
  value: string;
  onChange: (value: string) => void;
}

/** Minimum billable price and the equivalent maximum discount; editing either updates the other. */
export default function MinimumPriceInput({ price, value, onChange }: MinimumPriceInputProps) {
  // Holds the percent while it is being typed, so rounding never fights the cursor.
  const [percentDraft, setPercentDraft] = useState<string | null>(null);
  const listPrice = Number(price) || 0;
  const minimum = value.trim() === '' ? null : Number(value);
  const tooHigh = minimum != null && minimum > listPrice;
  const percent = percentDraft ?? (minimum == null ? '' : String(maxDiscountPercent(listPrice, minimum)));

  const changePercent = (text: string) => {
    setPercentDraft(text);
    onChange(text.trim() === '' ? '' : String(minimumForDiscount(listPrice, Number(text))));
  };

  return (
    <div className="flex flex-col gap-1.5">
      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Minimum price (UGX)"
          type="number"
          min={0}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Blank = no discount"
          error={tooHigh ? "Can't be above the price" : undefined}
        />
        <Input
          label="Max discount (%)"
          type="number"
          min={0}
          max={100}
          step="0.1"
          value={percent}
          onChange={(e) => changePercent(e.target.value)}
          onBlur={() => setPercentDraft(null)}
          placeholder="0"
        />
      </div>
      <p className="flex items-center gap-1.5 text-xs text-ink-muted">
        {tooHigh ? (
          <>
            <FaExclamationTriangle aria-hidden className="text-watch" /> Lower the minimum or raise the price.
          </>
        ) : minimum == null ? (
          <>
            <FaLock aria-hidden /> Billing cannot discount this price.
          </>
        ) : (
          <>
            <FaTag aria-hidden className="text-normal" /> Billing can lower it to {formatUGX(minimum)}.
          </>
        )}
      </p>
    </div>
  );
}
