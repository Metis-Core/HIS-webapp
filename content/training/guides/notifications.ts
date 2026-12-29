import { UserRoleEnum } from '@/enum/user.enum';
import type { TrainingGuide } from '../types';

const EVERYONE = Object.values(UserRoleEnum);

const guide: TrainingGuide = {
  slug: 'notifications',
  tagline: 'Never miss a critical result, a message or a patient handover.',
  summary:
    'Notifications and messages keep the whole team in step without phone calls or paper notes. When you sign in, a short catch-up shows what needs you first, then your messages, then quieter updates by module. Message one colleague or a whole team, and link the message to the patient it is about.',
  highlights: [
    'Critical results and urgent tasks come first every time you sign in.',
    'Chat with one colleague, or with a whole team such as Pharmacy.',
    'A reminder every 15 minutes until urgent items have been seen.',
    "Messages can carry a link to the patient's visit.",
    'Items clear themselves when you open the page they point to.',
  ],
  lessons: [
    {
      slug: 'catch-up',
      title: 'Catch up when you sign in',
      goal: 'Deal with what you missed in the right order: urgent items, then messages, then updates.',
      roles: EVERYONE,
      minutes: 3,
      video: true,
      captureAs: 'doctor',
      captureStart: '/messages',
      steps: [
        {
          title: 'Sign in and let the panel open',
          detail:
            'If anything is unread when you sign in, the **While you were away** panel opens by itself. It has three parts: **Needs your attention**, **Messages** and **Updates**.',
          shot: true,
          highlight: 'While you were away',
          capture: [
            { press: 'Escape' },
            { click: 'Notifications', role: 'button' },
            { waitFor: 'Needs your attention' },
          ],
        },
        {
          title: 'Start with Needs your attention',
          detail:
            'Critical and high-priority items show here as cards, for example a critical lab result or a patient who is ready for you. Read every card before anything else.',
          shot: true,
          highlight: 'Needs your attention',
        },
        {
          title: 'Click Open to act on a card',
          detail:
            "Click **Open** on a card. You go to the page it is about, such as the patient's record, and the item is marked as read.",
        },
        {
          title: 'Or click Got it',
          detail:
            'Already dealt with it, for example by phone? Click **Got it**. The card is marked as read and you stay where you are.',
          shot: true,
          highlight: 'Got it',
        },
        {
          title: 'Read your messages',
          detail:
            'Under **Messages**, each conversation has one row, like the chat list on your phone, with the number of unread messages. Click a row to open that chat. Reading it clears its notifications.',
        },
        {
          title: 'Skim the updates',
          detail:
            'Under **Updates**, each module has one row with a count, for example new patients in your queue or new lab orders. Click a row to open that module; its updates are marked as read.',
        },
        {
          title: 'Finish at the bottom of the panel',
          detail:
            'Click **Mark all as read** to clear what is left, or **See all notifications** to open the full list.',
          shot: true,
          highlight: 'Mark all as read',
        },
      ],
      tips: [
        'Clear **Needs your attention** first. **Mark all as read** clears urgent items too, so use it only after you have seen them.',
        'Closed the panel too early? Click the bell to open it again.',
      ],
    },
    {
      slug: 'bell-and-reminders',
      title: 'Use the bell, pop-ups and reminders',
      goal: 'Notice new items during your shift and get back to the catch-up panel at any time.',
      roles: EVERYONE,
      minutes: 2,
      captureAs: 'doctor',
      captureStart: '/dashboard',
      steps: [
        {
          title: 'Find the bell',
          detail:
            'The bell sits in the top bar, next to the round badge with your initial. Its number counts unread notifications. The number turns red when something urgent is waiting.',
          shot: true,
          highlight: 'Notifications',
          capture: [{ press: 'Escape' }],
        },
        {
          title: 'Click the bell',
          detail:
            'The same catch-up panel opens, with **Needs your attention**, **Messages** and **Updates**. Open it whenever the number goes up.',
          shot: true,
          highlight: 'Needs your attention',
          capture: [{ click: 'Notifications', role: 'button' }, { waitFor: 'Needs your attention' }],
        },
        {
          title: 'Watch for pop-ups',
          detail:
            'A new notification also pops up at the bottom right while you work, with an **Open** button. Critical ones stay on screen longer. If you miss one, it waits for you under the bell. To choose which kinds pop up, open **Settings** → **Preferences** → **Pop-up alerts**; critical alerts always pop up.',
        },
        {
          title: 'Act on the 15-minute reminder',
          detail:
            'While an urgent item is unread, a reminder appears every 15 minutes and stays on screen. Click **Review** to open the panel and deal with it.',
        },
        {
          title: 'Follow the counts in the side bar',
          detail:
            'Modules in the side bar show how many unread items they hold in a green bubble. **Messages**, for example, shows how many messages you have not read yet.',
          shot: true,
          highlight: 'Messages',
          capture: [{ press: 'Escape' }],
        },
        {
          title: 'Let items clear as you work',
          detail:
            'You rarely need to mark items by hand. Opening the page a notification points to marks it as read, and reading a chat clears its message notifications.',
        },
      ],
      tips: [
        'Check the bell between patients. A red number means a critical or high-priority item is waiting.',
        'The reminder stops once no urgent item is unread.',
      ],
    },
    {
      slug: 'notifications-page',
      title: 'Work through the Notifications page',
      goal: 'Find, open, archive and clear any notification from the full list.',
      roles: EVERYONE,
      minutes: 2,
      captureAs: 'doctor',
      captureStart: '/notifications',
      steps: [
        {
          title: 'Open the full list',
          detail:
            'Click **See all notifications** at the bottom of the catch-up panel. The counts at the top show **Unread**, **Critical**, **High priority** and **Total**.',
          shot: true,
          highlight: 'High priority',
          capture: [{ press: 'Escape' }],
        },
        {
          title: 'Read each row',
          detail:
            'Each row has a title, a short message and the time, newest first. Unread titles are in bold. Labels show the priority (critical, high, normal or low) and the status (unread, read or archived).',
          shot: true,
          highlight: 'Critical result',
        },
        {
          title: 'Click a row to open it',
          detail:
            "Click a notification to go to the page it is about, for example the patient's record for a lab result. It is marked as read.",
        },
        {
          title: 'Archive what you no longer need',
          detail:
            'Click **Archive** at the right of a row to file it away. You see "Archived". Archiving a notification does not change anything on the patient\'s record.',
        },
        {
          title: 'Mark everything as read',
          detail: 'When you have checked the list, click **Mark all read** at the top right. You see "All caught up".',
          shot: true,
          highlight: 'Mark all read',
        },
        {
          title: 'Look further back',
          detail: 'Use **Previous** and **Next** under the list to see older notifications.',
        },
      ],
      tips: [
        'Look for the red **critical** label first. A critical result needs action, not just reading.',
        'An empty list says "You\'re all caught up".',
      ],
    },
    {
      slug: 'message-a-colleague',
      title: 'Message a colleague',
      goal: 'Start a chat with one colleague, send a message and follow the reply.',
      roles: EVERYONE,
      minutes: 3,
      video: true,
      captureAs: 'nurse',
      captureStart: '/dashboard',
      steps: [
        {
          title: 'Open Messages',
          detail:
            'Click **Messages** in the side bar. A red number next to it counts unread messages. Your conversations are on the left, with the newest at the top.',
          shot: true,
          highlight: 'Messages',
          capture: [{ press: 'Escape' }, { click: 'Messages', role: 'link' }],
        },
        {
          title: 'Click New',
          detail:
            'Click the green **New** button above the list. A search box, **Search a colleague**, opens with the teams listed under it.',
          shot: true,
          highlight: 'New',
          capture: [{ click: 'New', role: 'button', exact: true }],
        },
        {
          title: 'Find your colleague',
          detail:
            'Type part of their username in **Search a colleague**, then click the right person. Their role shows on the right. Only active accounts are listed.',
          capture: [
            { fill: 'demo.doctor', placeholder: 'Search a colleague' },
            { click: 'demo.doctor', role: 'button', nth: 0 },
          ],
        },
        {
          title: 'Write your message',
          detail:
            "Click **Write a message** at the bottom and type. Keep it short, and give the patient's full name if it is about a patient.",
          shot: true,
          highlight: 'Send',
          capture: [
            {
              fill: 'Hello Doctor, Grace Namuli is waiting for you. Her temperature was 38.3 at triage.',
              placeholder: 'Write a message',
            },
          ],
        },
        {
          title: 'Click Send',
          detail:
            'Click **Send**, or press Enter; Shift and Enter starts a new line. Your message appears on the right in green, and your colleague gets a notification that opens this chat.',
          shot: true,
          highlight: 'Grace Namuli is waiting',
          capture: [{ click: 'Send', role: 'button', exact: true }, { pause: 1000 }],
        },
        {
          title: 'Read the reply',
          detail:
            'When your colleague answers, the chat moves to the top of the list with a red number. Open it to read; the number clears.',
        },
        {
          title: 'Link a message to a patient',
          detail:
            "On a patient's visit page, the **Doctor** card has **Message Dr … about this patient**. A message sent from there carries the link **About a patient visit**, so the doctor opens the visit in one click. Click **Remove** above the box if the link is not needed.",
        },
      ],
      tips: [
        'Messages suit things that can wait a few minutes. In an emergency, go to the person or phone them as well.',
      ],
    },
    {
      slug: 'message-a-team',
      title: 'Write to a whole team',
      goal: 'Reach whoever is on duty in a team, such as Pharmacy or the Laboratory, without knowing who it is.',
      roles: EVERYONE,
      minutes: 3,
      captureAs: 'reception',
      captureStart: '/messages',
      steps: [
        {
          title: 'Click New and look at the teams',
          detail:
            'In **Messages**, click **New**. The teams are listed first: Reception, Nurses, Doctors, Laboratory, Pharmacy, Accounts and Administration, each marked "Whole team".',
          shot: true,
          highlight: 'Whole team',
          capture: [{ press: 'Escape' }, { click: 'New', role: 'button', exact: true }],
        },
        {
          title: 'Open the team inbox',
          detail:
            'Click a team, for example **Pharmacy**. The chat header says "Team inbox: everyone on duty in this team sees these messages".',
          shot: true,
          highlight: 'Team inbox',
          capture: [{ click: 'Pharmacy', role: 'button', nth: 0 }],
        },
        {
          title: 'Write to the team',
          detail:
            "Type in the box at the bottom, which says **Write to Pharmacy**. Ask one clear question, and give the patient's name if it is about a patient.",
          shot: true,
          highlight: 'Send',
          capture: [
            {
              fill: 'Do we have amoxicillin syrup in stock? A mother is asking at reception.',
              placeholder: 'Write to Pharmacy',
            },
          ],
        },
        {
          title: 'Click Send',
          detail:
            'Click **Send**. Everyone on duty in the team gets the message, and any of them can answer. Each answer shows the name of the person who wrote it.',
          shot: true,
          highlight: 'amoxicillin syrup',
          capture: [{ click: 'Send', role: 'button', exact: true }, { pause: 1000 }],
        },
        {
          title: 'Reply privately when needed',
          detail:
            'In a team chat, each message from someone else shows their name and **Reply privately**. Click it to answer that person alone.',
        },
        {
          title: 'Message a team from a visit',
          detail:
            'On a visit page, click **Message a team about this visit**, choose the **Team**, write and click **Send**. You see, for example, "Sent to Pharmacy", and the message carries the link **About a patient visit**. In a consultation, doctors and nurses also have **Message Laboratory** and **Message Pharmacy**.',
        },
      ],
      tips: [
        'Write to a team when you need whoever is on duty, not one person. Anyone on duty can answer, so you are not waiting for one colleague.',
      ],
    },
  ],
  faqs: [
    {
      question: 'Why did a panel open as soon as I signed in?',
      answer:
        'You had unread items. The **While you were away** panel shows them in order of importance. Close it when you are done; the bell opens it again.',
    },
    {
      question: 'Why is my bell red?',
      answer:
        'At least one critical or high-priority item is unread, such as a critical lab result. Open the panel and deal with **Needs your attention**.',
    },
    {
      question: 'Will Mark all as read hide a critical result?',
      answer:
        "It marks the notification as read. The result itself stays on the patient's record, and the notification stays in the Notifications list. Open urgent items before you clear the rest.",
    },
    {
      question: 'Who receives a message sent to a team?',
      answer:
        'Everyone on duty in that team, for example all pharmacists. Any of them can reply to the team, or privately to you.',
    },
    {
      question: "I can't find a colleague when I click New.",
      answer:
        'Search by part of their username, not their full name. Only active accounts are listed: someone who has not yet changed their temporary password does not appear.',
    },
    {
      question: 'How do I stop the 15-minute reminder?',
      answer:
        'Open each urgent item, or click **Got it** on its card. The reminder stops once no urgent item is unread.',
    },
  ],
};

export default guide;
