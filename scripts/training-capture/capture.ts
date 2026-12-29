/**
 * Captures the Learning centre's screenshots and screen recordings from the demo app, driven by the
 * capture steps written into content/training/guides/*.ts. Run against demo data only (see README.md).
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { chromium, type Locator, type Page } from 'playwright';
import { TRAINING_GUIDES, type TrainingGuideWithEntry } from '@/content/training';
import { guideCover, lessonPoster, lessonVideo, stepShot } from '@/content/training/media';
import type { CaptureAction, DemoAccount, TrainingLesson } from '@/content/training/types';
import { DEMO_PASSWORD, DEMO_USERNAMES, WEB_URL } from './env';

const PUBLIC = resolve(process.cwd(), 'public');
const MANIFEST = resolve(process.cwd(), 'content/training/media.json');
const FAILURES = resolve(process.cwd(), '.training-failures');
const VIEWPORT = { width: 1440, height: 900 };
const ACTION_TIMEOUT = 12_000;
const SETTLE_MS = 900;
const FFMPEG = (() => {
  try {
    execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
})();

const only = (process.env.TRAINING_ONLY ?? '')
  .split(',')
  .map((filter) => filter.trim())
  .filter(Boolean);
const wanted = (guide: string, lesson: string) =>
  only.length === 0 || only.some((filter) => filter === guide || filter === `${guide}/${lesson}`);

const fileFor = (publicPath: string) => join(PUBLIC, publicPath);

interface Outcome {
  lesson: string;
  shots: number;
  video: boolean;
  failure?: string;
}

async function settle(page: Page) {
  await page.waitForTimeout(SETTLE_MS);
  for (let attempt = 0; attempt < 3; attempt += 1) {
    if ((await page.locator('[data-dialog-root]').count()) === 0) return;
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
  }
}

async function signIn(page: Page, account: DemoAccount) {
  for (let attempt = 1; ; attempt += 1) {
    await page.goto(`${WEB_URL}/auth`, { waitUntil: 'domcontentloaded' });
    await page.getByLabel(/^Username or email\*?$/).fill(DEMO_USERNAMES[account]);
    await page.getByLabel(/^Password\*?$/).fill(DEMO_PASSWORD);
    await page.getByRole('button', { name: 'Sign in' }).click();
    const outcome = await Promise.race([
      page
        .waitForURL((url) => !url.pathname.startsWith('/auth'), { timeout: 30_000 })
        .then(
          () => 'signed-in' as const,
          () => 'timed-out' as const,
        ),
      page
        .getByText('Too many attempts')
        .waitFor({ timeout: 30_000 })
        .then(
          () => 'throttled' as const,
          () => 'timed-out' as const,
        ),
    ]);
    if (outcome === 'signed-in') break;
    if (outcome === 'timed-out') throw new Error(`sign-in as ${DEMO_USERNAMES[account]} did not finish`);
    if (attempt === 2) {
      throw new Error('sign-in is rate limited: start the demo API with THROTTLE_AUTH_LIMIT=1000 (see README)');
    }
    await page.waitForTimeout(61_000);
  }
  if (account === 'admin') {
    await page.evaluate(() => window.sessionStorage.setItem('metis.viewAsRole', 'admin'));
  }
}

async function firstVisible(candidates: Locator[]): Promise<Locator> {
  for (const candidate of candidates) {
    if ((await candidate.count()) > 0) return candidate;
  }
  return candidates[candidates.length - 1];
}

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Exact names still match the side bar's count bubble after them, e.g. "Patients 3 unread notifications". */
const exactName = (text: string) => new RegExp(`^${escapeRegExp(text)}(\\s+\\d+\\s+unread\\s+[a-z]+)?$`);

const xpathLiteral = (text: string) => (text.includes('"') ? `'${text}'` : `"${text}"`);

/** The nearest element around `within` that also holds a control with the click text. */
const cardAround = (page: Page, within: string, click: string) =>
  page
    .getByText(within)
    .first()
    .locator(
      `xpath=ancestor::*[.//*[contains(normalize-space(.), ${xpathLiteral(click)})][self::button or self::a]][1]`,
    );

async function locateClick(page: Page, action: Extract<CaptureAction, { click: string }>): Promise<Locator> {
  const exact = action.exact ?? false;
  const name = exact ? exactName(action.click) : action.click;
  const find = (root: Page | Locator) =>
    action.role
      ? Promise.resolve(root.getByRole(action.role, { name }))
      : firstVisible([
          root.getByRole('button', { name }),
          root.getByRole('link', { name }),
          root.getByRole('tab', { name }),
          root.getByRole('radio', { name }),
          root.getByText(action.click, { exact }),
        ]);
  let located: Locator;
  if (action.within) {
    located = await find(cardAround(page, action.within, action.click));
  } else {
    // Controls in an open drawer or modal win over same-named ones on the page behind it (e.g. "Dispense").
    const dialog = await fieldScope(page);
    const inDialog = dialog === page ? null : await find(dialog);
    located = inDialog && (await inDialog.count()) > 0 ? inDialog : await find(page);
  }
  return action.nth === undefined ? located.first() : located.nth(action.nth);
}

/** Form fields behind an open modal can't be used, and their labels often repeat inside it (e.g. "Store"). */
async function fieldScope(page: Page): Promise<Page | Locator> {
  const dialogs = page.locator('[role="dialog"][aria-modal="true"]');
  return (await dialogs.count()) > 0 ? dialogs.last() : page;
}

async function perform(page: Page, action: CaptureAction) {
  if ('goto' in action) {
    await page.goto(`${WEB_URL}${action.goto}`, { waitUntil: 'domcontentloaded' });
  } else if ('click' in action) {
    await (await locateClick(page, action)).click({ timeout: ACTION_TIMEOUT });
  } else if ('choose' in action) {
    const scope = await fieldScope(page);
    const combobox = scope.getByRole('combobox', { name: action.label, exact: true });
    const field =
      (await combobox.count()) > 0 ? combobox.first() : scope.getByLabel(action.label, { exact: false }).first();
    await field.click({ timeout: ACTION_TIMEOUT });
    await page.getByRole('option', { name: action.choose }).first().click({ timeout: ACTION_TIMEOUT });
  } else if ('fill' in action && 'label' in action) {
    const scope = await fieldScope(page);
    await scope.getByLabel(action.label, { exact: false }).first().fill(action.fill, { timeout: ACTION_TIMEOUT });
  } else if ('fill' in action) {
    const scope = await fieldScope(page);
    await scope.getByPlaceholder(action.placeholder).first().fill(action.fill, { timeout: ACTION_TIMEOUT });
  } else if ('press' in action) {
    await page.keyboard.press(action.press);
  } else if ('waitFor' in action) {
    await page
      .getByText(action.waitFor)
      .first()
      .waitFor({ timeout: ACTION_TIMEOUT * 2 });
  } else {
    await page.waitForTimeout(action.pause);
  }
  await page.waitForTimeout(SETTLE_MS);
}

async function outline(page: Page, text: string | undefined): Promise<Locator | null> {
  if (!text) return null;
  const target = (
    await firstVisible([
      page.getByRole('button', { name: text }),
      page.getByRole('link', { name: text }),
      page.getByRole('tab', { name: text }),
      page.getByLabel(text),
      page.getByText(text),
    ])
  ).first();
  if ((await target.count()) === 0 || !(await target.isVisible())) return null;
  await target.scrollIntoViewIfNeeded().catch(() => undefined);
  await target.evaluate((element) => {
    const el = element as HTMLElement;
    el.dataset.trainingOutline = el.getAttribute('style') ?? '';
    el.style.outline = '3px solid #0e6b5c';
    el.style.outlineOffset = '3px';
    el.style.boxShadow = '0 0 0 8px rgba(14, 107, 92, 0.18)';
  });
  return target;
}

async function clearOutline(target: Locator | null) {
  await target
    ?.evaluate((element) => {
      const el = element as HTMLElement;
      el.setAttribute('style', el.dataset.trainingOutline ?? '');
      delete el.dataset.trainingOutline;
    })
    .catch(() => undefined);
}

async function screenshot(page: Page, publicPath: string) {
  const file = fileFor(publicPath);
  await mkdir(dirname(file), { recursive: true });
  await page.screenshot({ path: file, animations: 'disabled' });
}

function encodeVideo(raw: string, guide: string, lesson: string) {
  const mp4 = fileFor(lessonVideo(guide, lesson));
  const poster = fileFor(lessonPoster(guide, lesson));
  execFileSync('ffmpeg', [
    '-y',
    '-loglevel',
    'error',
    '-i',
    raw,
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '28',
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    '-an',
    mp4,
  ]);
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '1.5', '-i', raw, '-frames:v', '1', '-q:v', '4', poster]);
}

async function captureLesson(
  guide: TrainingGuideWithEntry,
  lesson: TrainingLesson,
  takeCover: boolean,
  videoDir: string,
): Promise<Outcome> {
  const browser = await chromium.launch({ slowMo: 80 });
  const record = Boolean(lesson.video) && FFMPEG;
  const context = await browser.newContext({
    viewport: VIEWPORT,
    deviceScaleFactor: 1,
    locale: 'en-GB',
    timezoneId: 'Africa/Kampala',
    recordVideo: record ? { dir: videoDir, size: VIEWPORT } : undefined,
  });
  const page = await context.newPage();
  const outcome: Outcome = { lesson: `${guide.slug}/${lesson.slug}`, shots: 0, video: false };
  try {
    await signIn(page, lesson.captureAs!);
    await page.goto(`${WEB_URL}${lesson.captureStart ?? guide.entry.href}`, { waitUntil: 'domcontentloaded' });
    await settle(page);
    if (takeCover) await screenshot(page, guideCover(guide.slug));
    for (const [index, step] of lesson.steps.entries()) {
      try {
        for (const action of step.capture ?? []) await perform(page, action);
      } catch (error) {
        outcome.failure = `step ${index + 1} "${step.title}": ${(error as Error).message.split('\n')[0]}`;
        await page
          .screenshot({ path: join(FAILURES, `${guide.slug}-${lesson.slug}-${index + 1}.png`) })
          .catch(() => undefined);
        break;
      }
      if (!step.shot) continue;
      const target = await outline(page, step.highlight);
      await page.waitForTimeout(250);
      await screenshot(page, stepShot(guide.slug, lesson.slug, index));
      await clearOutline(target);
      outcome.shots += 1;
    }
  } catch (error) {
    outcome.failure = `before the first step: ${(error as Error).message.split('\n')[0]}`;
    await page.screenshot({ path: join(FAILURES, `${guide.slug}-${lesson.slug}-start.png`) }).catch(() => undefined);
  } finally {
    const video = page.video();
    await context.close();
    await browser.close();
    if (record && video && !outcome.failure) {
      encodeVideo(await video.path(), guide.slug, lesson.slug);
      outcome.video = true;
    }
  }
  return outcome;
}

async function listMedia(dir: string): Promise<string[]> {
  if (!existsSync(dir)) return [];
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) =>
      entry.isDirectory() ? listMedia(join(dir, entry.name)) : Promise.resolve([join(dir, entry.name)]),
    ),
  );
  return nested.flat();
}

async function main() {
  const health = await fetch(`${WEB_URL}/auth`).catch(() => null);
  if (!health?.ok)
    throw new Error(`The demo app is not answering at ${WEB_URL} (see scripts/training-capture/README.md)`);

  const videoDir = await mkdtemp(join(tmpdir(), 'training-video-'));
  const outcomes: Outcome[] = [];
  for (const guide of TRAINING_GUIDES) {
    const coverLesson = guide.lessons.find((lesson) => lesson.captureAs);
    for (const lesson of guide.lessons) {
      if (!lesson.captureAs || !wanted(guide.slug, lesson.slug)) continue;
      process.stdout.write(`• ${guide.slug}/${lesson.slug} … `);
      const outcome = await captureLesson(guide, lesson, lesson === coverLesson, videoDir);
      outcomes.push(outcome);
      console.log(
        outcome.failure
          ? `stopped at ${outcome.failure} (${outcome.shots} shots kept)`
          : `${outcome.shots} shots${outcome.video ? ' + video' : ''}`,
      );
    }
  }
  await rm(videoDir, { recursive: true, force: true });

  const files = (await listMedia(join(PUBLIC, 'training')))
    .filter((file) => /\.(png|jpg|mp4)$/.test(file))
    .map((file) => `/${relative(PUBLIC, file).split('\\').join('/')}`)
    .sort();
  await writeFile(MANIFEST, `${JSON.stringify({ files }, null, 2)}\n`);

  const failed = outcomes.filter((outcome) => outcome.failure);
  console.log(
    `\n${outcomes.length} lessons, ${outcomes.reduce((n, o) => n + o.shots, 0)} screenshots, ${
      outcomes.filter((o) => o.video).length
    } videos; ${failed.length} stopped early. Manifest lists ${files.length} files.`,
  );
  if (!FFMPEG) console.log('ffmpeg was not found, so no videos were recorded.');
  if (failed.length) console.log('Failure screenshots are in .training-failures/ (git-ignored).');
}

main().catch((error: unknown) => {
  console.error((error as Error).message);
  process.exit(1);
});
