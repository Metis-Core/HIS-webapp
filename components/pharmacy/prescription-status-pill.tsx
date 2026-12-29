'use client';

import { Pill } from '@/components';
import type { PrescriptionStatusEnum } from '@/enum';
import { PRESCRIPTION_STATUS_ICON, PRESCRIPTION_STATUS_LABEL, PRESCRIPTION_STATUS_VARIANT } from './pharmacy-format';

export default function PrescriptionStatusPill({ status }: { status: PrescriptionStatusEnum }) {
  const Icon = PRESCRIPTION_STATUS_ICON[status];
  return (
    <Pill variant={PRESCRIPTION_STATUS_VARIANT[status]} icon={<Icon aria-hidden className="h-3 w-3" />}>
      {PRESCRIPTION_STATUS_LABEL[status]}
    </Pill>
  );
}
