'use client';

import { FaExclamationCircle } from 'react-icons/fa';
import type { IPrescriptionItem } from '@/interfaces';
import { givenText, notGivenText } from './pharmacy-format';

interface PrescriptionItemsProps {
  items: IPrescriptionItem[];
  /** Adds dosage, frequency, duration and instructions under each medicine. */
  detailed?: boolean;
}

/** Each medicine with how much was given, e.g. "10 of 15 given", and why any rest was not. */
export default function PrescriptionItems({ items, detailed = false }: PrescriptionItemsProps) {
  return (
    <ul className={`flex flex-col ${detailed ? 'divide-y divide-line' : 'gap-1'}`}>
      {items.map((i) => {
        const notGiven = notGivenText(i);
        return (
          <li key={i.id} className={detailed ? 'py-2.5 first:pt-0 last:pb-0' : undefined}>
            <p className="text-sm text-ink">
              <span className="font-medium">{i.item?.name ?? i.itemId}</span>
              <span className="text-xs tabular-nums text-ink-muted"> · {givenText(i)}</span>
            </p>
            {detailed && (
              <p className="text-xs text-ink-muted">
                {[i.dosage, i.frequency, i.duration].filter(Boolean).join(' · ')}
                {i.instructions ? ` — ${i.instructions}` : ''}
              </p>
            )}
            {notGiven && (
              <p className="mt-0.5 flex items-center gap-1 text-xs text-watch">
                <FaExclamationCircle aria-hidden className="h-3 w-3 shrink-0" />
                {notGiven}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}
