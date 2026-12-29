'use client';

import { useMemo, useState } from 'react';
import { FaBoxes, FaExclamationTriangle, FaPlus } from 'react-icons/fa';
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
  Stats,
  Tabs,
} from '@/components';
import InventoryItemDrawer from '@/components/drawers/inventory-item.drawer';
import StockMovementDrawer from '@/components/drawers/stock-movement.drawer';
import {
  ButtonVariantEnum,
  DepartmentEnum,
  InventoryStoreTypeEnum,
  ModalDrawerModeEnum,
  PillVariantEnum,
  StatVariantEnum,
  UserRoleEnum,
} from '@/enum';
import { formatDay, formatTimestamp } from '@/helpers/format';
import { formatStockQuantity } from '@/helpers/inventory.format';
import { toastPromise } from '@/helpers/toast';
import {
  useActiveInventoryStores,
  useInventoryItems,
  useInventoryStock,
  useInventoryStores,
  useInventoryTransactions,
  useListTotal,
  useLowStock,
  usePagedSearch,
  useRoles,
  useUrlPage,
} from '@/hooks';
import { inventoryItemsService, inventoryStockService } from '@/helpers/inventory.service';
import { MAX_PAGE_SIZE } from '@/helpers/pagination';
import type { ICreateInventoryItemDto, IInventoryItem, IOption, IUpdateInventoryItemDto } from '@/interfaces';
import { useConfirm } from '@/providers';

type TabId = 'items' | 'stock' | 'low' | 'transactions' | 'stores';

/** The item being moved, and the store to start on (the row's store, or the store filter). */
interface StockTarget {
  item: IInventoryItem;
  storeId?: string;
}

// The low-stock list cannot be narrowed to one store, so the store filter is not offered there.
const STORE_FILTER_TABS: readonly TabId[] = ['items', 'stock', 'transactions'];

const NEGATIVE_TYPES = new Set(['ISSUE', 'TRANSFER_OUT', 'ADJUSTMENT_OUT', 'DISPOSAL']);

export default function InventoryPage() {
  const [tab, setTab] = useState<TabId>('items');
  const [drawerMode, setDrawerMode] = useState<ModalDrawerModeEnum | null>(null);
  const [selected, setSelected] = useState<IInventoryItem | null>(null);
  const [stockTarget, setStockTarget] = useState<StockTarget | null>(null);
  const [storeFilter, setStoreFilter] = useState('');
  const { stores: activeStores } = useActiveInventoryStores();
  const roles = useRoles();
  const confirm = useConfirm();

  // Every tab pages on the server and keeps its own page in the URL.
  const itemsList = usePagedSearch('itemsPage');
  const stockList = usePagedSearch('stockPage');
  const [lowPage, setLowPage] = useUrlPage('lowPage');
  const [txPage, setTxPage] = useUrlPage('txPage');

  const {
    items,
    pagination: itemsPagination,
    createItem,
    updateItem,
    removeItem,
  } = useInventoryItems({ page: itemsList.page, search: itemsList.debouncedSearch });
  // A store deactivated since it was picked no longer narrows the lists.
  const storeId = activeStores.some((store) => store.id === storeFilter) ? storeFilter : undefined;
  const { stock, pagination: stockPagination } = useInventoryStock({
    page: stockList.page,
    search: stockList.debouncedSearch,
    storeId,
  });
  const { lowStock, pagination: lowPagination } = useLowStock({ page: lowPage });
  const {
    transactions,
    pagination: txPagination,
    recordTransaction,
  } = useInventoryTransactions({ page: txPage, storeId });
  const activeItemsCount = useListTotal(inventoryItemsService.buildListUrl({ isActive: true, limit: 1 }));
  const allItemsCount = useListTotal(inventoryItemsService.buildListUrl({ limit: 1 }));
  const movementsCount = useListTotal(inventoryStockService.buildTransactionsUrl({ limit: 1 }));

  // On-hand totals (all stores, or the filtered store) for just the items on this page.
  const pageItemIds = items.map((i) => i.id);
  const { stock: pageStock } = useInventoryStock(
    { itemIds: pageItemIds, storeId, limit: MAX_PAGE_SIZE },
    { enabled: tab === 'items' && pageItemIds.length > 0 },
  );
  // Current balances of the item being adjusted, for the stock drawer.
  const { stock: stockItemRows } = useInventoryStock(
    { itemIds: stockTarget ? [stockTarget.item.id] : [], limit: MAX_PAGE_SIZE },
    { enabled: Boolean(stockTarget) },
  );

  const canManage = roles.isAdmin;
  const canAdjustStock = roles.is(
    UserRoleEnum.SUPER_ADMIN,
    UserRoleEnum.ADMIN,
    UserRoleEnum.PHARMACIST,
    UserRoleEnum.LAB_TECH,
  );

  const onHandByItem = useMemo(() => {
    const map = new Map<string, number>();
    pageStock.forEach((st) => map.set(st.itemId, (map.get(st.itemId) ?? 0) + st.quantity));
    return map;
  }, [pageStock]);

  const stats = [
    { label: 'Active items', value: activeItemsCount, icon: FaBoxes, variant: StatVariantEnum.Emerald },
    { label: 'Low stock', value: lowPagination.total, icon: FaBoxes, variant: StatVariantEnum.Amber },
    { label: 'Total SKUs', value: allItemsCount, icon: FaBoxes, variant: StatVariantEnum.Blue },
    { label: 'Stock movements', value: movementsCount, icon: FaBoxes, variant: StatVariantEnum.Green },
  ];

  const openAdd = () => {
    setSelected(null);
    setDrawerMode(ModalDrawerModeEnum.ADD);
  };
  const openEdit = (i: IInventoryItem) => {
    setSelected(i);
    setDrawerMode(ModalDrawerModeEnum.EDIT);
  };
  const closeDrawer = () => {
    setDrawerMode(null);
    setSelected(null);
  };

  const save = async (payload: ICreateInventoryItemDto | IUpdateInventoryItemDto, id?: string) => {
    if (id) {
      return (
        await toastPromise(updateItem(id, payload), {
          loading: 'Saving…',
          success: 'Item updated',
          error: "Couldn't save — retry",
        })
      ).ok;
    }
    return (
      await toastPromise(createItem(payload as ICreateInventoryItemDto), {
        loading: 'Creating…',
        success: 'Item created',
        error: "Couldn't create — retry",
      })
    ).ok;
  };

  const remove = async (i: IInventoryItem) => {
    const ok = await confirm({ title: `Remove ${i.name}?`, confirmLabel: 'Remove item', danger: true });
    if (!ok) return;
    await toastPromise(removeItem(i.id), {
      loading: 'Removing…',
      success: 'Item removed',
      error: "Couldn't remove — retry",
    });
  };

  const changeStoreFilter = (next: string) => {
    setStoreFilter(next);
    stockList.setPage(1);
    setTxPage(1);
  };
  const storeOptions: IOption[] = [
    { label: 'All stores', value: '' },
    ...activeStores.map((store) => ({ label: store.name, value: store.id })),
  ];

  const activeList = tab === 'stock' ? stockList : itemsList;
  const filterBar = STORE_FILTER_TABS.includes(tab) && (
    <div className="flex flex-wrap items-end gap-3">
      {tab !== 'transactions' && (
        <Input
          className="max-w-sm"
          placeholder="Search SKU / name"
          value={activeList.search}
          onChange={(e) => activeList.setSearch(e.target.value)}
        />
      )}
      {activeStores.length > 1 && (
        <div className="w-60">
          <Dropdown
            compact
            label="Store"
            options={storeOptions}
            value={storeOptions.find((o) => o.value === (storeId ?? '')) ?? storeOptions[0]}
            onChange={(o) => changeStoreFilter((o as IOption).value as string)}
          />
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        description={
          roles.is(UserRoleEnum.LAB_TECH)
            ? 'Laboratory reagents and consumables in the lab stores.'
            : 'Medications, consumables, and equipment across stores.'
        }
        action={
          tab === 'items' && canManage ? (
            <Button type="button" variant={ButtonVariantEnum.PRIMARY} onClick={openAdd}>
              <FaPlus className="text-xs" />
              New item
            </Button>
          ) : undefined
        }
      />

      <Stats items={stats} />

      <Tabs<TabId>
        tabs={[
          { id: 'items', label: 'Items' },
          { id: 'stock', label: 'Stock levels' },
          { id: 'low', label: `Low stock (${lowPagination.total})` },
          { id: 'transactions', label: 'Transactions' },
          { id: 'stores', label: 'Stores' },
        ]}
        active={tab}
        onChange={setTab}
      />

      {filterBar}

      {tab === 'items' && (
        <>
          {items.length === 0 ? (
            <EmptyState
              message={itemsList.debouncedSearch ? 'No items match your search' : 'No inventory items yet'}
              icon={FaBoxes}
              actionLabel={canManage && !itemsList.debouncedSearch ? 'Add first item' : undefined}
              onAction={canManage && !itemsList.debouncedSearch ? openAdd : undefined}
            />
          ) : (
            <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
              <DataTable
                rows={items}
                rowKey={(i) => i.id}
                columns={[
                  { key: 'sku', header: 'SKU', className: 'font-mono text-xs text-ink', cell: (i) => i.sku },
                  { key: 'name', header: 'Name', className: 'font-medium text-ink', cell: (i) => i.name },
                  { key: 'type', header: 'Type', className: 'capitalize text-ink-muted', cell: (i) => i.type },
                  {
                    key: 'onHand',
                    header: 'On hand',
                    className: 'tabular-nums text-ink',
                    cell: (i) => {
                      const onHand = onHandByItem.get(i.id) ?? 0;
                      return i.isActive && onHand <= i.minStockLevel ? (
                        <Pill variant={PillVariantEnum.WARNING} icon={<FaExclamationTriangle aria-hidden />}>
                          {formatStockQuantity(onHand, i)}
                        </Pill>
                      ) : (
                        formatStockQuantity(onHand, i)
                      );
                    },
                  },
                  {
                    key: 'pack',
                    header: 'Pack',
                    className: 'text-ink-muted',
                    cell: (i) =>
                      i.packSize > 1 ? `${i.packSize} ${i.unitOfMeasure} / ${i.packUnit}` : i.unitOfMeasure,
                  },
                  {
                    key: 'reorder',
                    header: 'Reorder at',
                    className: 'tabular-nums text-ink-muted',
                    cell: (i) => i.minStockLevel,
                  },
                  {
                    key: 'status',
                    header: 'Status',
                    cell: (i) => (
                      <Pill variant={i.isActive ? PillVariantEnum.SUCCESS : PillVariantEnum.DEFAULT}>
                        {i.isActive ? 'active' : 'inactive'}
                      </Pill>
                    ),
                  },
                  (canManage || canAdjustStock) && {
                    key: 'actions',
                    header: 'Actions',
                    align: 'right',
                    cell: (i) => (
                      <div className="flex justify-end gap-3">
                        {canAdjustStock && (
                          <RowAction onClick={() => setStockTarget({ item: i, storeId })}>Add / adjust stock</RowAction>
                        )}
                        {canManage && (
                          <>
                            <RowAction onClick={() => openEdit(i)}>Edit</RowAction>
                            <RowAction danger onClick={() => remove(i)}>
                              Delete
                            </RowAction>
                          </>
                        )}
                      </div>
                    ),
                  },
                ]}
              />
              <Pagination {...itemsPagination} onPageChange={itemsList.setPage} label="Item pages" />
            </div>
          )}
        </>
      )}

      {tab === 'stock' && (
        <>
          {stock.length === 0 ? (
            <EmptyState
              message={
                stockList.debouncedSearch ? 'No stock matches' : 'No stock yet — receive stock from the Items tab'
              }
              icon={FaBoxes}
            />
          ) : (
            <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
              <DataTable
                rows={stock}
                rowKey={(s) => s.id}
                columns={[
                  { key: 'store', header: 'Store', className: 'text-ink', cell: (s) => s.store?.name ?? '—' },
                  {
                    key: 'item',
                    header: 'Item',
                    className: 'text-ink',
                    cell: (s) => (s.item ? `${s.item.name} (${s.item.sku})` : '—'),
                  },
                  {
                    key: 'available',
                    header: 'Available',
                    className: 'tabular-nums text-ink',
                    cell: (s) =>
                      s.item != null && s.quantity <= s.item.minStockLevel ? (
                        <Pill variant={PillVariantEnum.WARNING} icon={<FaExclamationTriangle aria-hidden />}>
                          {formatStockQuantity(s.quantity, s.item)} · {s.quantity === 0 ? 'out' : 'low'}
                        </Pill>
                      ) : (
                        formatStockQuantity(s.quantity, s.item)
                      ),
                  },
                  {
                    key: 'reorder',
                    header: 'Reorder at',
                    className: 'tabular-nums text-ink-muted',
                    cell: (s) => s.item?.minStockLevel ?? '—',
                  },
                  {
                    key: 'restocked',
                    header: 'Last restock',
                    className: 'text-xs text-ink-muted tabular-nums',
                    cell: (s) => (s.lastRestockedAt ? formatDay(s.lastRestockedAt) : '—'),
                  },
                  canAdjustStock && {
                    key: 'actions',
                    header: '',
                    align: 'right',
                    cell: (s) =>
                      s.item && (
                        <RowAction onClick={() => setStockTarget({ item: s.item!, storeId: s.storeId })}>
                          Add / adjust
                        </RowAction>
                      ),
                  },
                ]}
              />
              <Pagination {...stockPagination} onPageChange={stockList.setPage} label="Stock pages" />
            </div>
          )}
        </>
      )}

      {tab === 'low' &&
        (lowStock.length === 0 ? (
          <EmptyState message="No low-stock alerts" icon={FaBoxes} />
        ) : (
          <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
            <DataTable
              rows={lowStock}
              rowKey={(s) => s.id}
              columns={[
                { key: 'store', header: 'Store', className: 'text-ink', cell: (s) => s.store?.name ?? '—' },
                {
                  key: 'item',
                  header: 'Item',
                  className: 'text-ink',
                  cell: (s) => (s.item ? `${s.item.name} (${s.item.sku})` : '—'),
                },
                {
                  key: 'onHand',
                  header: 'On hand',
                  className: 'tabular-nums text-critical',
                  cell: (s) => formatStockQuantity(s.quantity, s.item),
                },
                {
                  key: 'reorder',
                  header: 'Reorder at',
                  className: 'tabular-nums text-ink-muted',
                  cell: (s) => s.item?.minStockLevel ?? '—',
                },
                canAdjustStock && {
                  key: 'actions',
                  header: '',
                  align: 'right',
                  cell: (s) =>
                    s.item && (
                      <RowAction onClick={() => setStockTarget({ item: s.item!, storeId: s.storeId })}>
                        Restock
                      </RowAction>
                    ),
                },
              ]}
            />
            <Pagination {...lowPagination} onPageChange={setLowPage} label="Low stock pages" />
          </div>
        ))}

      {tab === 'transactions' &&
        (transactions.length === 0 ? (
          <EmptyState message="No transactions yet" icon={FaBoxes} />
        ) : (
          <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
            <DataTable
              rows={transactions}
              rowKey={(t) => t.id}
              columns={[
                {
                  key: 'date',
                  header: 'Date',
                  className: 'text-xs text-ink-muted tabular-nums',
                  cell: (t) => formatTimestamp(t.createdAt),
                },
                { key: 'store', header: 'Store', className: 'text-ink', cell: (t) => t.store?.name ?? '—' },
                { key: 'item', header: 'Item', className: 'text-ink', cell: (t) => t.item?.name ?? '—' },
                {
                  key: 'type',
                  header: 'Type',
                  className: 'capitalize text-ink-muted',
                  cell: (t) => t.type.replaceAll('_', ' ').toLowerCase(),
                },
                {
                  key: 'qty',
                  header: 'Qty',
                  className: 'tabular-nums',
                  cell: (t) => {
                    const negative = NEGATIVE_TYPES.has(t.type);
                    return (
                      <span className={negative ? 'text-critical' : 'text-ink'}>
                        {negative ? '−' : '+'}
                        {t.quantity}
                      </span>
                    );
                  },
                },
                {
                  key: 'batch',
                  header: 'Batch',
                  className: 'font-mono text-xs text-ink-muted',
                  cell: (t) => t.batchNumber ?? '—',
                },
                {
                  key: 'expiry',
                  header: 'Expiry',
                  className: 'text-xs tabular-nums',
                  cell: (t) => {
                    const expired = t.expiryDate ? new Date(t.expiryDate) < new Date() : false;
                    return (
                      <span className={expired ? 'font-semibold text-critical' : 'text-ink-muted'}>
                        {t.expiryDate ?? '—'}
                      </span>
                    );
                  },
                },
                {
                  key: 'balance',
                  header: 'Balance',
                  className: 'tabular-nums text-ink',
                  cell: (t) => t.runningBalance,
                },
              ]}
            />
            <Pagination {...txPagination} onPageChange={setTxPage} label="Transaction pages" />
          </div>
        ))}

      {tab === 'stores' && <StoresPanel canManage={canManage} />}

      <InventoryItemDrawer mode={drawerMode} item={selected} onClose={closeDrawer} onSave={save} />
      <StockMovementDrawer
        item={stockTarget?.item ?? null}
        storeId={stockTarget?.storeId}
        stock={stockItemRows}
        onClose={() => setStockTarget(null)}
        onSubmit={recordTransaction}
      />
    </div>
  );
}

const storeTypeOptions: IOption[] = Object.values(InventoryStoreTypeEnum).map((v) => ({ label: v, value: v }));
const departmentOptions: IOption[] = [
  { label: 'None', value: '' },
  ...Object.values(DepartmentEnum).map((v) => ({ label: v.replaceAll('_', ' '), value: v })),
];

function StoresPanel({ canManage }: { canManage: boolean }) {
  const [page, setPage] = useUrlPage('storesPage');
  const { stores, pagination, createStore, updateStore } = useInventoryStores({ page });
  const [name, setName] = useState('');
  const [type, setType] = useState<InventoryStoreTypeEnum>(InventoryStoreTypeEnum.DEPARTMENT);
  const [department, setDepartment] = useState('');

  const add = async () => {
    if (!name.trim()) {
      toast.error('Store name is required');
      return;
    }
    const result = await toastPromise(
      createStore({
        name: name.trim(),
        type,
        department: (department || undefined) as DepartmentEnum | undefined,
      }),
      {
        loading: 'Creating store…',
        success: 'Store created',
        error: "Couldn't create store — retry",
      },
    );
    if (!result.ok) return;
    setName('');
    setDepartment('');
  };

  const toggle = async (id: string, isActive: boolean) => {
    await toastPromise(updateStore(id, { isActive: !isActive }), {
      loading: 'Saving…',
      success: isActive ? 'Store deactivated' : 'Store activated',
      error: "Couldn't update store — retry",
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {canManage && (
        <form
          className="grid grid-cols-1 items-end gap-3 rounded-lg border border-line bg-surface-raised p-4 md:grid-cols-4"
          onSubmit={(e) => {
            e.preventDefault();
            void add();
          }}
        >
          <Input
            label="Store name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Main Pharmacy"
          />
          <Dropdown
            label="Type"
            options={storeTypeOptions}
            value={storeTypeOptions.find((o) => o.value === type) ?? null}
            onChange={(o) => setType((o as IOption).value as InventoryStoreTypeEnum)}
          />
          <Dropdown
            label="Department (pharmacy dispenses from main pharmacy)"
            options={departmentOptions}
            value={departmentOptions.find((o) => o.value === department) ?? null}
            onChange={(o) => setDepartment((o as IOption).value as string)}
          />
          <Button type="submit" variant={ButtonVariantEnum.PRIMARY}>
            <FaPlus className="text-xs" />
            Add store
          </Button>
        </form>
      )}

      {stores.length === 0 ? (
        <EmptyState message="No stores yet" icon={FaBoxes} />
      ) : (
        <div className="overflow-hidden rounded-lg border border-line bg-surface-raised">
          <DataTable
            rows={stores}
            rowKey={(s) => s.id}
            columns={[
              { key: 'name', header: 'Name', className: 'font-medium text-ink', cell: (s) => s.name },
              { key: 'type', header: 'Type', className: 'text-ink-muted', cell: (s) => s.type },
              {
                key: 'department',
                header: 'Department',
                className: 'capitalize text-ink-muted',
                cell: (s) => (s.department ? s.department.replaceAll('_', ' ') : '—'),
              },
              {
                key: 'status',
                header: 'Status',
                cell: (s) => (
                  <Pill variant={s.isActive ? PillVariantEnum.SUCCESS : PillVariantEnum.DEFAULT}>
                    {s.isActive ? 'active' : 'inactive'}
                  </Pill>
                ),
              },
              canManage && {
                key: 'actions',
                header: '',
                align: 'right',
                cell: (s) => (
                  <RowAction onClick={() => toggle(s.id, s.isActive)}>
                    {s.isActive ? 'Deactivate' : 'Activate'}
                  </RowAction>
                ),
              },
            ]}
          />
          <Pagination {...pagination} onPageChange={setPage} label="Store pages" />
        </div>
      )}
    </div>
  );
}
