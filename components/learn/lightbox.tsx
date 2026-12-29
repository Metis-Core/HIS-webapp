'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { FaTimes } from 'react-icons/fa';
import { isTopDialog, releaseScrollLock } from '@/components/modals/top-dialog';
import { useFocusTrap } from './use-focus-trap';

interface LightboxProps {
  src: string | null;
  alt: string;
  onClose: () => void;
}

/** A screenshot at full size over the page; Escape, the close button or a click outside closes it. */
export default function Lightbox({ src, alt, onClose }: LightboxProps) {
  const root = useRef<HTMLDivElement>(null);
  const open = Boolean(src);

  // Declared before the focus trap so it notes the opener before focus moves in, and gives focus back on close.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    return () => opener?.focus();
  }, [open]);

  useFocusTrap(root, open);

  useEffect(() => {
    if (!src) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isTopDialog(root.current)) onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      releaseScrollLock();
    };
  }, [src, onClose]);

  if (!src || typeof document === 'undefined') return null;

  return createPortal(
    <div
      ref={root}
      data-dialog-root
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close screenshot"
        className="absolute inset-0 bg-black/70"
        onClick={onClose}
      />
      <figure className="relative z-10 max-h-full max-w-6xl overflow-auto rounded-xl bg-surface-raised p-2 shadow-2xl">
        <Image src={src} alt={alt} width={1440} height={900} className="h-auto w-full rounded-lg" />
        <figcaption className="flex items-center justify-between gap-3 px-2 pt-2 text-sm text-ink-muted">
          {alt}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium text-ink hover:bg-surface"
          >
            <FaTimes aria-hidden className="h-3.5 w-3.5" /> Close
          </button>
        </figcaption>
      </figure>
    </div>,
    document.body,
  );
}
