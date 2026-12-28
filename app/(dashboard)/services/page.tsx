'use client';

import { useState } from 'react';
import { FaConciergeBell, FaFlask, FaLock, FaPlus, FaProcedures, FaXRay } from 'react-icons/fa';
import { toast } from 'sonner';
import {
  Button,
  DataTable,
  Dropdown,
  EmptyState,
  Input,
  PageHeader,
  Pagination,
  Pill,
  RowAction,
  ServiceDrawer,
  Stats,
} from '@/components';
import { maxDiscountPercent, minimumPayload } from '@/components/billing/billing-format';
import Segmented from '@/components/inputs/segmented';
import { CATEGORY_OPTIONS, categoryLabel, KIND_LABEL } from '@/components/services/price-list-format';
import PricingDrawer from '@/components/services/pricing.drawer';
import { ModalDrawerModeEnum, PillVariantEnum, PriceListKindEnum, StatVariantEnum } from '@/enum';
import { extractErrorMessage } from '@/helpers/errors';
import { formatFee } from '@/helpers/format';
import { priceListService } from '@/helpers/price-list.service';
import { roleInGroup } from '@/helpers/role-groups';
import servicesService from '@/helpers/services.service';
import { toastPromise } from '@/helpers/toast';
import { useCheckIn, useListTotal, usePagedSearch, usePriceList } from '@/hooks';
import { useAuth, useConfirm } from '@/providers';
import type {
  ICreateServiceDto,
  IOption,
  IPriceListItem,
  IService,
  IUpdatePricingDto,
  IUpdateServiceDto,
  ServiceFormValues,
} from '@/interfaces';

type KindFilter = PriceListKindEnum | 'all';
type StatusFilter = 'all' | 'active' | 'inactive';

const KIND_FILTERS: { value: KindFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: PriceListKindEnum.SERVICE, label: 'Services' },
  { value: PriceListKindEnum.LAB, label: 'Lab' },
  { value: PriceListKindEnum.IMAGING, label: 'Imaging' },
  { value: PriceListKindEnum.PROCEDURE, label: 'Procedures' },
];

const STATUS_FILTERS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'Any status' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
];

const countUrl = (kind: PriceListKindEnum) => priceListService.listUrl({ kind, limit: 1 });

export default function ServicesPage() {
  const { effectiveRole } = useAuth();
  const canManage = roleInGroup(effectiveRole, 'ADMINS');
  const confirm = useConfirm();
  const { page, setPage, search, setSearch, debouncedSearch } = usePagedSearch();
  const [kind, setKind] = useState<KindFilter>('all');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');

  const { items, pagination, isLoading, updatePricing, refreshAfter } = usePriceList({
    page,
    search: debouncedSearch,
    kind: kind === 'all' ? undefined : kind,
    category: category || undefined,
    isActive: status === 'all' ? undefined : status === 'active',
  });

  const [serviceMode, setServiceMode] = useState<ModalDrawerModeEnum | null>(null);
  const [selectedService, setSelectedService] = useState<IService | null>(null);
  const [pricing, setPricing] = useState<IPriceListItem | null>(null);

  const serviceCount = useListTotal(countUrl(PriceListKindEnum.SERVICE));
  const labCount = useListTotal(countUrl(PriceListKindEnum.LAB));
  const imagingCount = useListTotal(countUrl(PriceListKindEnum.IMAGING));
  const procedureCount = useListTotal(countUrl(PriceListKindEnum.PROCEDURE));
  const { consultationFee } = useCheckIn();

  const stats = [
    { label: 'General services', value: serviceCount, icon: FaConciergeBell, variant: StatVariantEnum.Green },
    { label: 'Lab tests', value: labCount, icon: FaFlask, variant: StatVariantEnum.Emerald },
    { label: 'Imaging', value: imagingCount, icon: FaXRay, variant: StatVariantEnum.Blue },
    { label: 'Procedures', value: procedureCount, icon: FaProcedures, variant: StatVariantEnum.Amber },
    {
      label: 'Consultation fee',
      value: consultationFee ? formatFee(consultationFee.fee) : 'Not set',
      icon: FaConciergeBell,
      variant: StatVariantEnum.Blue,
    },
  ];

  const categoryOptions: IOption[] = kind === 'all' ? [] : CATEGORY_OPTIONS[kind];
  const filtering = Boolean(debouncedSearch) || kind !== 'all' || Boolean(category) || status !== 'all';

  const changeKind = (next: KindFilter) => {
    setKind(next);
    setCategory('');
    setPage(1);
  };
  const changeCategory = (next: string) => {
    setCategory(next);
    setPage(1);
  };
  const changeStatus = (next: StatusFilter) => {
    setStatus(next);
    setPage(1);
  };

  const openNewService = () => {
    setSelectedService(null);
    setServiceMode(ModalDrawerModeEnum.ADD);
  };
  const openService = async (id: string) => {
    try {
      setSelectedService(await servicesService.getOne(id));
      setServiceMode(ModalDrawerModeEnum.EDIT);
    } catch (err) {
      toast.error(extractErrorMessage(err, "Couldn't open the service — retry"));
    }
  };
  const closeService = () => {
    setServiceMode(null);
    setSelectedService(null);
  };

  const saveService = async (values: ServiceFormValues) => {
    const payload: ICreateServiceDto | IUpdateServiceDto = {
      name: values.name.trim(),
      code: values.code.trim().toUpperCase() || undefined,
      fee: Number(values.fee),
      minFee: minimumPayload(values.minFee),
      description: values.description.trim() || undefined,
      isActive: values.isActive,
    };
    const { ok } = selectedService
      ? await toastPromise(refreshAfter(servicesService.update(selectedService.id, payload)), {
          loading: 'Saving…',
          success: 'Service updated',
          error: "Couldn't save — retry",
        })
      : await toastPromise(refreshAfter(servicesService.create(payload as ICreateServiceDto)), {
          loading: 'Creating…',
          success: 'Service created',
          error: "Couldn't create — retry",
        });
    if (ok) closeService();
    return ok;
  };

  const removeServiceItem = async (item: IPriceListItem) => {
    const confirmed = await confirm({
      title: `Remove ${item.name}?`,
      message: 'It will no longer be billed or appear on the price list.',
      confirmLabel: 'Remove service',
      danger: true,
    });
    if (!confirmed) return;
    await toastPromise(refreshAfter(servicesService.remove(item.id)), {
      loading: 'Removing…',
      success: 'Service removed',
      error: "Couldn't remove — retry",
    });
  };

  const savePricing = async (item: IPriceListItem, dto: IUpdatePricingDto) =>
    (
      await toastPromise(updatePricing(item, dto), {
        loading: 'Saving price…',
        success: `${item.name} price saved`,
        error: "Couldn't save the price — retry",
      })
    ).ok;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        description="Everything the facility bills — general services, lab tests, imaging and procedures — with the lowest price each may be discounted to."
        action={
          canManage ? (
            <Button type="button" onClick={openNewService}>
              <FaPlus className="text-xs" />
              New service
            </Button>
          ) : undefined
        }
      />

      <Stats items={stats} />

      <div className="flex flex-wrap items-end gap-3 rounded-lg border border-line bg-surface-raised p-4">
        <Segmented label="Type" options={KIND_FILTERS} value={kind} onChange={changeKind} />
        {categoryOptions.length > 0 && (
          <div className="w-52">
            <Dropdown
              label="Category"
              options={[{ label: 'All categories', value: '' }, ...categoryOptions]}
              value={
                categoryOptions.find((option) => option.value === category) ?? { label: 'All categories', value: '' }
              }
              onChange={(option) => changeCategory(String((option as IOption).value))}
            />
          </div>
        )}
        <Segmented label="Status" options={STATUS_FILTERS} value={status} onChange={changeStatus} />
        <div className="ml-auto w-full max-w-xs">
          <Input
            label="Search"
            placeholder="Name, code or abbreviation"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {items.length === 0 ? (
        filtering ? (
          <EmptyState message="Nothing on the price list matches these filters" icon={FaConciergeBell} />
        ) : (
          <EmptyState
            message="No services yet"
            icon={FaConciergeBell}
            actionLabel={canManage ? 'Add first service' : undefined}
            onAction={canManage ? openNewService : undefined}
          />
        )
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
          <DataTable
            caption="Price list"
            rows={items}
            rowKey={(item) => `${item.kind}-${item.id}`}
            columns={[
              {
                key: 'name',
                header: 'Name',
                cell: (item) => (
                  <div className="flex flex-col">
                    <span className="font-medium text-ink">{item.name}</span>
                    {(item.code || item.abbreviation) && (
                      <span className="font-mono text-[11px] text-ink-muted">
                        {[item.code, item.abbreviation].filter(Boolean).join(' · ')}
                      </span>
                    )}
                  </div>
                ),
              },
              {
                key: 'type',
                header: 'Type',
                cell: (item) => <Pill variant={PillVariantEnum.DEFAULT}>{KIND_LABEL[item.kind]}</Pill>,
              },
              {
                key: 'category',
                header: 'Category',
                className: 'text-ink-muted',
                cell: (item) => categoryLabel(item.kind, item.category),
              },
              {
                key: 'price',
                header: 'Price',
                className: 'tabular-nums text-ink',
                cell: (item) => formatFee(item.price),
              },
              {
                key: 'lowest',
                header: 'Lowest price',
                className: 'tabular-nums',
                cell: (item) =>
                  item.minPrice != null ? (
                    <span className="text-ink">
                      {formatFee(item.minPrice)}
                      <span className="ml-1 text-xs text-ink-muted">
                        (−{maxDiscountPercent(item.price, item.minPrice)}%)
                      </span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs text-ink-muted">
                      <FaLock aria-hidden /> Fixed
                    </span>
                  ),
              },
              {
                key: 'status',
                header: 'Status',
                cell: (item) => (
                  <Pill variant={item.isActive ? PillVariantEnum.SUCCESS : PillVariantEnum.DEFAULT}>
                    {item.isActive ? 'active' : 'inactive'}
                  </Pill>
                ),
              },
              canManage && {
                key: 'actions',
                header: 'Actions',
                align: 'right',
                cell: (item) =>
                  item.kind === PriceListKindEnum.SERVICE ? (
                    <div className="flex justify-end gap-3">
                      <RowAction onClick={() => void openService(item.id)}>Edit</RowAction>
                      <RowAction danger onClick={() => void removeServiceItem(item)}>
                        Delete
                      </RowAction>
                    </div>
                  ) : (
                    <RowAction onClick={() => setPricing(item)}>Edit price</RowAction>
                  ),
              },
            ]}
          />
          <Pagination {...pagination} loading={isLoading} onPageChange={setPage} label="Price list pages" />
        </div>
      )}

      <ServiceDrawer
        mode={serviceMode}
        service={selectedService}
        onClose={closeService}
        onSave={saveService}
        onEdit={(service) => void openService(service.id)}
      />
      <PricingDrawer item={pricing} onClose={() => setPricing(null)} onSave={savePricing} />
    </div>
  );
}
