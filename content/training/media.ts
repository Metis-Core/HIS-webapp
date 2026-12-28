import manifest from './media.json';

const captured = new Set<string>((manifest as { files: string[] }).files);

const pad = (index: number) => String(index + 1).padStart(2, '0');

export const stepShot = (guide: string, lesson: string, stepIndex: number) =>
  `/training/${guide}/${lesson}/${pad(stepIndex)}.png`;
export const lessonVideo = (guide: string, lesson: string) => `/training/${guide}/${lesson}.mp4`;
export const lessonPoster = (guide: string, lesson: string) => `/training/${guide}/${lesson}.jpg`;
export const guideCover = (guide: string) => `/training/${guide}/cover.png`;

/** Whether the capture script produced this file; slots without media are simply not shown. */
export const hasMedia = (path: string) => captured.has(path);
