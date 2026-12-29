'use client';

import { useCallback, useId, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { FaQuestionCircle } from 'react-icons/fa';
import { Button, Modal } from '@/components';
import { findGuide } from '@/content/training';
import { hasMedia, stepShot } from '@/content/training/media';
import { ButtonVariantEnum } from '@/enum';
import { NEXT_PARAM } from '@/helpers/next-path';
import Lightbox from './lightbox';
import RichText from './rich-text';
import { useFocusTrap } from './use-focus-trap';

const STEPS = [
  {
    title: 'Get your username and temporary password',
    text: "An administrator sets up your account and gives you both. Ask your manager if you haven't had them yet.",
  },
  {
    title: 'Sign in',
    text: 'On this page, type your username or work email and the temporary password, then click **Sign in**.',
  },
  {
    title: 'Choose your own password',
    text: "The first time you sign in, you'll be asked to choose your own password. Use one that only you know.",
  },
  {
    title: 'Choose your role if asked',
    text: 'If you see **Choose a role to continue**, click the card for your job, for example **Nurse** or **Receptionist**.',
  },
  {
    title: 'Find your way',
    text: 'The **side bar** on the left lists the modules for your role. The **?** button on every screen opens help for that screen. The **Learning centre** has short lessons for your role, and the **welcome tour** shows you round. You can replay the tour from the Learning centre.',
  },
];

const SIGN_IN = findGuide('getting-started')?.lessons.find((lesson) => lesson.slug === 'sign-in');
const SHOTS = (SIGN_IN?.steps ?? []).flatMap((step, index) => {
  const src = stepShot('getting-started', 'sign-in', index);
  return hasMedia(src) ? [{ src, alt: `Screenshot: ${step.title}`, caption: step.title }] : [];
});

/** "New here?" on the sign-in page: first-day steps in plain words, with screenshots of what comes next. */
export default function NewHereGuide() {
  const router = useRouter();
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState<(typeof SHOTS)[number] | null>(null);
  const [learnAfterSignIn, setLearnAfterSignIn] = useState(false);

  useFocusTrap(content, open, '[role="dialog"]');

  const close = useCallback(() => {
    setOpen(false);
    trigger.current?.focus();
  }, []);

  const signInThenLearn = () => {
    router.replace(`/auth?${NEXT_PARAM}=/learn`, { scroll: false });
    setLearnAfterSignIn(true);
    setOpen(false);
    const field = document.querySelector<HTMLInputElement>('form input:not([type="hidden"])');
    (field ?? trigger.current)?.focus();
  };

  return (
    <div className="flex flex-col items-center gap-1 text-center">
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="inline-flex items-center gap-2 rounded-lg px-2 py-1 text-sm font-medium text-primary transition hover:text-primary-hover"
      >
        <FaQuestionCircle aria-hidden className="h-3.5 w-3.5" /> New here? How to get started
      </button>
      <p role="status" className="text-xs text-ink-muted">
        {learnAfterSignIn && 'The Learning centre opens after you sign in.'}
      </p>

      <Modal open={open} onClose={close} title="How to get started">
        <div ref={content} className="flex flex-col gap-4">
          <div
            role="region"
            aria-label="First-day steps"
            tabIndex={0}
            data-autofocus
            className="-m-1 flex max-h-[calc(100dvh-15rem)] flex-col gap-5 overflow-y-auto p-1 focus-visible:outline-2 focus-visible:outline-brand"
          >
            <p className="text-sm text-ink-muted">Your first day with Metis Care, in five short steps.</p>
            <ol className="flex flex-col gap-4">
              {STEPS.map((step, index) => (
                <li key={step.title} className="grid grid-cols-[1.75rem_1fr] gap-3">
                  <span
                    aria-hidden
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-soft text-xs font-semibold text-brand"
                  >
                    {index + 1}
                  </span>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="text-sm font-semibold text-ink">{step.title}</h3>
                    <p className="text-sm leading-relaxed text-ink-muted">
                      <RichText text={step.text} />
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            {SHOTS.length > 0 && (
              <section aria-labelledby={`${id}-shots`} className="flex flex-col gap-2">
                <h3 id={`${id}-shots`} className="text-sm font-semibold text-ink">
                  What you&apos;ll see after signing in
                </h3>
                <ul className="grid grid-cols-2 gap-3">
                  {SHOTS.map((shot) => (
                    <li key={shot.src} className="flex flex-col gap-1">
                      <button
                        type="button"
                        onClick={() => setZoom(shot)}
                        className="group block overflow-hidden rounded-lg border border-line"
                      >
                        <Image
                          src={shot.src}
                          alt={shot.alt}
                          width={1440}
                          height={900}
                          sizes="13rem"
                          className="h-auto w-full transition group-hover:opacity-90"
                        />
                        <span className="sr-only">Enlarge the screenshot</span>
                      </button>
                      <span aria-hidden className="text-xs text-ink-muted">
                        {shot.caption}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">
            <Button type="button" variant={ButtonVariantEnum.GHOST} onClick={close}>
              Close
            </Button>
            <Button type="button" onClick={signInThenLearn}>
              Sign in, then open the Learning centre
            </Button>
          </div>
        </div>
      </Modal>

      <Lightbox src={zoom?.src ?? null} alt={zoom?.alt ?? ''} onClose={() => setZoom(null)} />
    </div>
  );
}
