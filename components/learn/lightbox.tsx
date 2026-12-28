'use client';

import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { isTopDialog, releaseScrollLock } from '@/components/modals/top-dialog';

interface LightboxProps {
  src: string | null;
  alt: string;
  onClose: () => void;
}

/** A screenshot at full size over the page; Escape or a click outside closes it. */
export default function Lightbox({ src, alt, onClose }: LightboxProps) {
  const root = useRef<HTMLDivElement>(null);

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
      <button type="button" aria-label="Close screenshot" className="absolute inset-0 bg-black/70" onClick={onClose} />
      <figure className="relative z-10 max-h-full max-w-6xl overflow-auto rounded-xl bg-surface-raised p-2 shadow-2xl">
        <Image src={src} alt={alt} width={1440} height={900} className="h-auto w-full rounded-lg" />
        <figcaption className="px-2 pt-2 text-sm text-ink-muted">{alt}</figcaption>
      </figure>
    </div>,
    document.body,
  );
}
