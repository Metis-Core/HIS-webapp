'use client';

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import Button from '@/components/buttons/button';
import Modal from '@/components/modals/modal';
import { ButtonVariantEnum } from '@/enum';

export interface ConfirmOptions {
  title: string;
  message?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** Destructive actions get a red confirm button. */
  danger?: boolean;
}

type Confirm = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<Confirm | null>(null);

/** One app-styled confirmation dialog for the whole app; resolve with useConfirm(). */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<(ConfirmOptions & { resolve: (ok: boolean) => void }) | null>(null);

  const confirm = useCallback<Confirm>(
    (options) => new Promise<boolean>((resolve) => setRequest({ ...options, resolve })),
    [],
  );

  const settle = (ok: boolean) => {
    request?.resolve(ok);
    setRequest(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal open={Boolean(request)} onClose={() => settle(false)} title={request?.title ?? ''}>
        {request?.message && <div className="text-sm text-ink-muted">{request.message}</div>}
        <div className="mt-5 flex justify-end gap-2">
          <Button type="button" variant={ButtonVariantEnum.GHOST} onClick={() => settle(false)}>
            {request?.cancelLabel ?? 'Cancel'}
          </Button>
          <Button
            type="button"
            autoFocus
            variant={request?.danger ? ButtonVariantEnum.DANGER : ButtonVariantEnum.PRIMARY}
            onClick={() => settle(true)}
          >
            {request?.confirmLabel ?? 'Confirm'}
          </Button>
        </div>
      </Modal>
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): Confirm {
  const confirm = useContext(ConfirmContext);
  if (!confirm) throw new Error('useConfirm must be used inside ConfirmProvider');
  return confirm;
}
