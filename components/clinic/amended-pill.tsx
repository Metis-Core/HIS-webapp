import { FaHistory } from 'react-icons/fa';
import { Pill } from '@/components';
import { PillVariantEnum } from '@/enum';

/** Marks a record that was changed after it was saved; the changes are listed with the record. */
export default function AmendedPill() {
  return (
    <Pill variant={PillVariantEnum.INFO} icon={<FaHistory aria-hidden className="h-3 w-3" />}>
      Amended
    </Pill>
  );
}
