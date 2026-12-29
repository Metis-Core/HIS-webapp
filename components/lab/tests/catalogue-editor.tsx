'use client';

import { useState } from 'react';
import { Pill } from '@/components';
import { RowAction } from '@/components/tables/data-table';
import { ModalDrawerModeEnum, PillVariantEnum } from '@/enum';
import { toastPromise } from '@/helpers/toast';
import { useConfirm } from '@/providers/confirm.provider';

interface CatalogueEntry {
  id: string;
  name: string;
  isActive: boolean;
}

interface CatalogueEditorOptions<TPayload> {
  /** Capitalised noun for the toasts, e.g. 'Test' gives "Test created". */
  noun: string;
  save: (payload: TPayload, id?: string) => Promise<unknown>;
  setActive: (id: string, isActive: boolean) => Promise<unknown>;
  remove: (id: string) => Promise<unknown>;
}

/** Drawer state plus save, (de)activate and remove for an orderable catalogue (lab tests, imaging and procedures). */
export function useCatalogueEditor<T extends CatalogueEntry, TPayload>(options: CatalogueEditorOptions<TPayload>) {
  const { noun } = options;
  const confirm = useConfirm();
  const [mode, setMode] = useState<ModalDrawerModeEnum | null>(null);
  const [selected, setSelected] = useState<T | null>(null);

  const openDrawer = (next: ModalDrawerModeEnum, entry: T | null) => {
    setSelected(entry);
    setMode(next);
  };

  return {
    mode,
    selected,
    add: () => openDrawer(ModalDrawerModeEnum.ADD, null),
    edit: (entry: T) => openDrawer(ModalDrawerModeEnum.EDIT, entry),
    close: () => setMode(null),
    /** Resolves true once saved, so the drawer stays open for a retry after a failure. */
    save: async (payload: TPayload, id?: string) =>
      (
        await toastPromise(options.save(payload, id), {
          loading: 'Saving…',
          success: id ? `${noun} updated` : `${noun} created`,
          error: "Couldn't save — retry",
        })
      ).ok,
    toggleActive: async (entry: T) => {
      await toastPromise(options.setActive(entry.id, !entry.isActive), {
        loading: 'Saving…',
        success: entry.isActive ? `${entry.name} can no longer be ordered` : `${entry.name} can now be ordered`,
        error: "Couldn't update — retry",
      });
    },
    remove: async (entry: T) => {
      const confirmed = await confirm({
        title: `Remove ${entry.name}?`,
        confirmLabel: `Remove ${noun.toLowerCase()}`,
        danger: true,
      });
      if (!confirmed) return;
      await toastPromise(options.remove(entry.id), {
        loading: 'Removing…',
        success: `${noun} removed`,
        error: "Couldn't remove — retry",
      });
    },
  };
}

export function CatalogueStatusPill({ active }: { active: boolean }) {
  return (
    <Pill variant={active ? PillVariantEnum.SUCCESS : PillVariantEnum.DEFAULT}>{active ? 'active' : 'inactive'}</Pill>
  );
}

interface CatalogueRowActionsProps<T extends CatalogueEntry> {
  entry: T;
  onToggleActive: (entry: T) => void;
  onEdit: (entry: T) => void;
  onDelete: (entry: T) => void;
}

export function CatalogueRowActions<T extends CatalogueEntry>({
  entry,
  onToggleActive,
  onEdit,
  onDelete,
}: CatalogueRowActionsProps<T>) {
  return (
    <div className="flex justify-end gap-2">
      <RowAction onClick={() => onToggleActive(entry)}>{entry.isActive ? 'Deactivate' : 'Activate'}</RowAction>
      <RowAction onClick={() => onEdit(entry)}>Edit</RowAction>
      <RowAction danger onClick={() => onDelete(entry)}>
        Delete
      </RowAction>
    </div>
  );
}
