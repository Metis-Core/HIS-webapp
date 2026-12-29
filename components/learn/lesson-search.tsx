'use client';

import { useId, useMemo, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FaSearch } from 'react-icons/fa';
import { searchLessons } from '@/content/training';
import { lessonHref } from './path-progress';

interface LessonSearchProps {
  autoFocus?: boolean;
  /** Called once a lesson is chosen, e.g. to close the search row on a phone. */
  onNavigate?: () => void;
}

/** Finds lessons by what staff want to do; a result opens the lesson at its place in the guide. */
export default function LessonSearch({ autoFocus, onNavigate }: LessonSearchProps) {
  const router = useRouter();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const results = useMemo(() => (query.trim().length >= 2 ? searchLessons(query) : null), [query]);

  const chosen = () => {
    setQuery('');
    setOpen(false);
    onNavigate?.();
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    const first = results?.[0];
    if (!first) return;
    router.push(lessonHref(first.guide.slug, first.lesson.slug));
    chosen();
  };

  // Arrow keys move between the box and the results; Escape closes them.
  const onKeyDown = (event: KeyboardEvent) => {
    const links = Array.from(list.current?.querySelectorAll('a') ?? []);
    const index = links.findIndex((link) => link === document.activeElement);
    if (event.key === 'Escape' && open && results) {
      event.preventDefault();
      setOpen(false);
      input.current?.focus();
    } else if (event.key === 'ArrowDown' && !open && results) {
      event.preventDefault();
      setOpen(true);
    } else if (event.key === 'ArrowDown' && links.length > 0) {
      event.preventDefault();
      links[Math.min(index + 1, links.length - 1)].focus();
    } else if (event.key === 'ArrowUp' && index >= 0) {
      event.preventDefault();
      (index === 0 ? input.current : links[index - 1])?.focus();
    }
  };

  let status = '';
  if (results) {
    status =
      results.length === 0
        ? 'No lesson matches'
        : `${results.length} lesson${results.length === 1 ? '' : 's'} found. Use the down arrow to reach them.`;
  }

  return (
    <form
      role="search"
      aria-label="Lessons"
      onSubmit={onSubmit}
      onKeyDown={onKeyDown}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false);
      }}
      className="relative w-full"
    >
      <label htmlFor={`${id}-query`} className="sr-only">
        Search lessons
      </label>
      <FaSearch
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
      />
      <input
        ref={input}
        id={`${id}-query`}
        type="search"
        autoFocus={autoFocus}
        autoComplete="off"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        placeholder="Search lessons, e.g. record a payment"
        aria-describedby={`${id}-status`}
        className="h-9 w-full rounded-lg border border-line bg-surface-raised pl-9 pr-3 text-sm text-ink outline-none transition placeholder:text-ink-muted/70 focus:border-brand focus:ring-1 focus:ring-brand"
      />
      <p id={`${id}-status`} role="status" className="sr-only">
        {status}
      </p>

      {open && results && (
        // Keeps focus in the box on press, so the results stay open until the click lands (Safari doesn't focus links).
        <div
          onMouseDown={(event) => event.preventDefault()}
          className="absolute inset-x-0 top-full z-40 mt-1 max-h-[70vh] overflow-y-auto rounded-lg border border-line bg-surface-raised shadow-lg"
        >
          {results.length === 0 ? (
            <p className="px-4 py-3 text-sm text-ink-muted">
              No lesson matches. Try other words, or browse the modules.
            </p>
          ) : (
            <ul ref={list} aria-label="Matching lessons" className="divide-y divide-line">
              {results.map(({ guide, lesson, excerpt }) => (
                <li key={`${guide.slug}/${lesson.slug}`}>
                  <Link
                    href={lessonHref(guide.slug, lesson.slug)}
                    onClick={chosen}
                    className="flex flex-col gap-0.5 px-4 py-2.5 hover:bg-surface focus:bg-surface"
                  >
                    <span className="text-sm font-medium text-ink">{lesson.title}</span>
                    <span className="line-clamp-1 text-xs text-ink-muted">
                      {guide.entry.module} · {excerpt}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </form>
  );
}
