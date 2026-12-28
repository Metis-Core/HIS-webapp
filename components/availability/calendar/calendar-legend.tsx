import { FaBan } from 'react-icons/fa';
import { AvailabilityStatusEnum } from '@/enum';
import { AVAILABILITY_CELL, AVAILABILITY_ICON, AVAILABILITY_LABEL } from '../availability-status';
import { HATCHED } from './calendar-format';

const SWATCH = 'relative flex h-5 w-5 items-center justify-center rounded';

export default function CalendarLegend() {
  return (
    <ul aria-label="Legend" className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted">
      {Object.values(AvailabilityStatusEnum).map((status) => {
        const Icon = AVAILABILITY_ICON[status];
        return (
          <li key={status} className="flex items-center gap-1.5">
            <span className={`${SWATCH} ${AVAILABILITY_CELL[status]}`}>
              <Icon aria-hidden className="h-3 w-3" />
            </span>
            {AVAILABILITY_LABEL[status]}
          </li>
        );
      })}
      <li className="flex items-center gap-1.5">
        <span className={`${SWATCH} ${AVAILABILITY_CELL[AvailabilityStatusEnum.AVAILABLE]}`}>
          <span aria-hidden className="absolute inset-x-0.5 bottom-0.5 h-1 rounded-full bg-watch" />
        </span>
        Part of the day
      </li>
      <li className="flex items-center gap-1.5">
        <span className={`${SWATCH} ${HATCHED}`}>
          <FaBan aria-hidden className="h-3 w-3" />
        </span>
        Account suspended or inactive
      </li>
    </ul>
  );
}
