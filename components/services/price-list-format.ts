import { LabTestCategoryEnum, OrderKindEnum, PriceListKindEnum, type ProcedureCategoryEnum } from '@/enum';
import { CATEGORIES_BY_KIND, CATEGORY_LABEL } from '@/components/orders/order-format';
import type { IOption } from '@/interfaces';

export const KIND_LABEL: Record<PriceListKindEnum, string> = {
  [PriceListKindEnum.SERVICE]: 'General service',
  [PriceListKindEnum.LAB]: 'Lab test',
  [PriceListKindEnum.IMAGING]: 'Imaging',
  [PriceListKindEnum.PROCEDURE]: 'Procedure',
};

const capitalise = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

const procedureOptions = (kind: OrderKindEnum): IOption[] =>
  CATEGORIES_BY_KIND[kind].map((value) => ({ value, label: CATEGORY_LABEL[value] }));

/** Categories a kind can be filtered by; general services have none. */
export const CATEGORY_OPTIONS: Record<PriceListKindEnum, IOption[]> = {
  [PriceListKindEnum.SERVICE]: [],
  [PriceListKindEnum.LAB]: Object.values(LabTestCategoryEnum).map((value) => ({ value, label: capitalise(value) })),
  [PriceListKindEnum.IMAGING]: procedureOptions(OrderKindEnum.RADIOLOGY),
  [PriceListKindEnum.PROCEDURE]: procedureOptions(OrderKindEnum.SURGERY),
};

export function categoryLabel(kind: PriceListKindEnum, category: string | null): string {
  if (!category) return '—';
  if (kind === PriceListKindEnum.LAB) return capitalise(category);
  return CATEGORY_LABEL[category as ProcedureCategoryEnum] ?? capitalise(category);
}
