import { UserRoleEnum } from '@/enum/user.enum';
import type { TrainingGuide } from '../types';

const { ADMIN, ACCOUNTANT } = UserRoleEnum;

const MANAGERS = [ACCOUNTANT, ADMIN];

const guide: TrainingGuide = {
  slug: 'management',
  tagline: 'See how the clinic is running, without waiting for reports.',
  summary:
    "Management puts the numbers that matter on one page: visits, money received and still owed, waiting times, clinical activity and each doctor's workload. Pick today, the last 7 or 30 days, or your own dates, and the figures come straight from the day's work, so there is nothing to add up by hand.",
  highlights: [
    'Visits, money received and money still owed on one page.',
    'Money received by method and by day, with voided payments left out.',
    'Average waiting time for each department, to spot bottlenecks.',
    "The live queue, and each doctor's waiting patients and availability.",
    'Refreshes itself every minute; any period from one day up to a year.',
  ],
  lessons: [
    {
      slug: 'read-the-overview',
      title: "Read the clinic's headline numbers",
      goal: 'Pick a period and read the four headline figures: visits, money received, money still owed and average wait.',
      roles: MANAGERS,
      minutes: 3,
      video: true,
      captureAs: 'accountant',
      captureStart: '/management',
      steps: [
        {
          title: 'Open Management',
          detail:
            'Click **Management** in the side bar; accountants and administrators see it. The page opens on the last **7 days** and refreshes itself every minute.',
          shot: true,
          highlight: '7 days',
          capture: [{ waitFor: 'Still owed' }],
        },
        {
          title: 'Choose the period',
          detail:
            'At the top, click **Today**, **7 days** or **30 days**. For other dates, click **Custom** and set **From** and **To**. The figures reload by themselves.',
          shot: true,
          highlight: 'Today',
          capture: [{ click: 'Today', role: 'radio' }],
        },
        {
          title: 'Read Visits',
          detail:
            '**Visits** counts the visits opened in the period. The line under it shows how many patients were newly registered.',
        },
        {
          title: 'Read money received and owed',
          detail:
            '**Money received** is every payment recorded in the period, by any method, with voided payments left out. **Still owed** is the unpaid balance on all open invoices right now, whatever dates you pick; the line under it counts those invoices.',
          shot: true,
          highlight: 'Still owed',
        },
        {
          title: 'Read Average wait',
          detail:
            '**Average wait** is the average time from a patient being ready for a stage to being called, across all departments. A dash means no stage was finished in the period. The sections further down break every figure down.',
        },
      ],
      tips: [
        'Look at the same period each week, for example the last 7 days every Monday, so changes stand out.',
        'For a single past day, choose Custom and set From and To to the same date.',
      ],
    },
    {
      slug: 'money-in-and-owed',
      title: 'Check money received and owed',
      goal: 'See takings by payment method and by day, and how much patients still owe the facility.',
      roles: MANAGERS,
      minutes: 3,
      captureAs: 'accountant',
      captureStart: '/management',
      steps: [
        {
          title: 'Pick the period',
          detail: 'Click **30 days** for a monthly view, or **Custom** for exact dates such as a calendar month.',
          shot: true,
          highlight: '30 days',
          capture: [{ click: '30 days', role: 'radio' }],
        },
        {
          title: 'Read Money received by method',
          detail:
            'The **Money received** section splits the takings into cash, mobile money, card and insurance. Voided payments are left out.',
          shot: true,
          highlight: 'Recorded payments by method',
        },
        {
          title: 'Check what is still owed',
          detail:
            'At the foot of that section, the **Still owed** line gives the number of open invoices and the total unpaid. To follow it up, go to **Billing** and use the **Open** filter on **Invoices**.',
        },
        {
          title: 'Read Received each day',
          detail:
            "**Received each day** lists the takings for each business day, so you can compare them with each day's close-out in **Billing**.",
          shot: true,
          highlight: 'Received each day',
        },
        {
          title: 'Use your own dates',
          detail:
            "Click **Custom**, then pick **From** and **To**; a range can be up to one year long. If you see **Couldn't load the figures — check the dates and retry**, make sure **From** is not after **To** and the range is not longer than a year.",
          shot: true,
          highlight: 'Custom',
          capture: [{ click: 'Custom', role: 'radio' }],
        },
      ],
      tips: [
        "For a single day, Money received should match that day's totals on the Billing Day close-out tab.",
        "Still owed does not change with the dates you pick; it is always today's open balance.",
      ],
    },
    {
      slug: 'waiting-and-activity',
      title: 'Find long waits and busy departments',
      goal: 'Use waiting times and clinical activity to see where patients wait longest and how much work each area did.',
      roles: MANAGERS,
      minutes: 3,
      captureAs: 'admin',
      captureStart: '/management',
      steps: [
        {
          title: 'Choose a longer period',
          detail: 'Click **7 days** or **30 days**, so the averages rest on enough patients.',
          capture: [{ click: '30 days', role: 'radio' }],
        },
        {
          title: 'Read Time spent waiting',
          detail:
            'Each row of **Time spent waiting** is a department, with **Served** (the stages finished) and **Average wait**, from when the patient was ready for that stage to when they were called. Reception is not included.',
          shot: true,
          highlight: 'Served',
          capture: [{ waitFor: 'Time spent waiting' }],
        },
        {
          title: 'Spot the bottleneck',
          detail:
            'A department with a long wait and many patients served is where extra hands help most. Check the same period last month with **Custom** to see whether it is getting better.',
        },
        {
          title: 'Read Clinical activity',
          detail:
            '**Clinical activity** counts consultations, lab orders, imaging orders, procedure orders and prescriptions in the period. **Most common diagnoses** lists the five diagnoses doctors recorded most.',
          shot: true,
          highlight: 'Clinical activity',
        },
        {
          title: 'Read Patients seen',
          detail:
            '**Patients seen** splits the visits by type (walk in, appointment or emergency) and lists the number of visits each day.',
          shot: true,
          highlight: 'Patients seen',
        },
      ],
      tips: [
        'A long average with few patients served may come from one long delay; look at a shorter period to find it.',
        'Diagnoses come from the codes doctors pick in consultations, so they are only as complete as the notes.',
      ],
    },
    {
      slug: 'live-queue-and-doctors',
      title: "See the live queue and doctors' workload",
      goal: 'Check how many patients are waiting in each department right now, and which doctors are free.',
      roles: MANAGERS,
      minutes: 2,
      captureAs: 'admin',
      captureStart: '/management',
      steps: [
        {
          title: 'Find In the queue right now',
          detail:
            'Scroll down to **In the queue right now**. It ignores the dates and counts the patients in each department now, by status, such as **Triage · Waiting**. **Nobody is waiting.** means the queues are empty.',
          shot: true,
          highlight: 'In the queue right now',
          capture: [{ waitFor: 'In the queue right now' }],
        },
        {
          title: 'Read the Doctors list',
          detail:
            'Each active doctor shows as **Dr** and their username, with how many patients are **waiting** for them and their availability: **Available**, **Busy**, **On leave** or **Out of office**.',
          shot: true,
          highlight: 'Dr demo.doctor',
        },
        {
          title: 'Balance the load',
          detail:
            'If one doctor has many patients waiting while another is free, reception can move a patient with **Change doctor** on the visit. Doctors on leave or out of office get no new patients; a busy doctor gets new patients only when no one else is available.',
        },
        {
          title: "Correct a doctor's status",
          detail:
            "If a doctor's status is wrong, for example still **Available** after going home, an administrator can change it under **Users**, **Availability**, **Right now**. Doctors can also change their own from the status chip in the top bar.",
        },
      ],
      tips: ['Keep this page open on a screen during busy clinics: it refreshes itself every minute.'],
    },
  ],
  faqs: [
    {
      question: 'Why does Money received not match the cash in the drawer?',
      answer:
        'Money received adds up every method: cash, mobile money, card and insurance, without voided payments. For the cash drawer alone, use Cash expected in the drawer on the Billing, Day close-out tab.',
    },
    {
      question: 'Does Still owed change when I pick different dates?',
      answer:
        'No. Still owed is the unpaid balance on every open invoice right now, whatever the dates. The other figures follow the period you pick.',
    },
    {
      question: 'What counts as waiting time?',
      answer:
        'For each stage finished in the period, the time from when the patient was ready for it (checked in, or the previous stage finished) to when they were called or started. Reception is left out.',
    },
    {
      question: 'How far back can I look?',
      answer:
        'Choose Custom and set From and To. A range can be up to one year long; for longer periods, look at one year at a time.',
    },
    {
      question: 'Are the queue and doctors sections for the dates I picked?',
      answer:
        'No. In the queue right now and Doctors always show the present moment. The whole page refreshes itself every minute.',
    },
    {
      question: 'Who can see this page?',
      answer: 'Accountants and administrators. Other roles do not have Management in their side bar.',
    },
  ],
};

export default guide;
