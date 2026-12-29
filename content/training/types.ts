import type { UserRoleEnum } from '@/enum/user.enum';

/** Demo accounts the capture script signs in as (see DEMO_DATA.md). */
export type DemoAccount = 'admin' | 'reception' | 'nurse' | 'doctor' | 'lab' | 'pharmacist' | 'accountant';

/**
 * One browser action the capture script performs before a step's screenshot.
 * Text and labels are matched the way Playwright's getByRole / getByLabel / getByText match them.
 */
export type CaptureAction =
  | { goto: string }
  | {
      click: string;
      role?: 'button' | 'link' | 'tab' | 'radio' | 'checkbox' | 'combobox' | 'menuitem' | 'option' | 'row' | 'cell';
      exact?: boolean;
      nth?: number;
      /** Text inside the card or section that holds the control, for controls repeated on the page (e.g. "Save result"). */
      within?: string;
    }
  | { fill: string; label: string }
  | { fill: string; placeholder: string }
  /** Pick an option in a Dropdown (react-select): open the field by its label, then choose the option text. */
  | { choose: string; label: string }
  | { press: string }
  | { waitFor: string }
  | { pause: number };

export interface TrainingStep {
  /** Short instruction in the imperative, e.g. "Click New patient". */
  title: string;
  /** Where to look, what to click or type, what happens next and what to check. */
  detail: string;
  /** Capture a screenshot of the screen after this step; shown when the capture exists. */
  shot?: boolean;
  /** Visible text of the control to outline in the screenshot. */
  highlight?: string;
  /** What the capture script does to reach this step's screen, in order. */
  capture?: CaptureAction[];
}

export interface TrainingLesson {
  slug: string;
  title: string;
  /** What the learner can do after the lesson. */
  goal: string;
  roles: readonly UserRoleEnum[];
  minutes: number;
  steps: TrainingStep[];
  tips?: string[];
  /** Record the lesson as a short screen recording. */
  video?: boolean;
  /** Demo account the capture script signs in as for this lesson. */
  captureAs?: DemoAccount;
  /** Page the capture starts on. */
  captureStart?: string;
}

export interface TrainingGuide {
  /** Matches an entry in catalogue.ts, which holds the module name, route and roles. */
  slug: string;
  /** Marketing one-liner, at most 12 words. */
  tagline: string;
  /** Two or three sentences on what the module does and why it helps. */
  summary: string;
  /** Three to five benefits. */
  highlights: string[];
  lessons: TrainingLesson[];
  faqs: { question: string; answer: string }[];
}
