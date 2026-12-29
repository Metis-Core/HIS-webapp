import { UserRoleEnum } from '@/enum/user.enum';
import type { CaptureAction, TrainingGuide } from '../types';

const { ADMIN } = UserRoleEnum;

const ACCOUNT_SEARCH = 'Search username / email';
const TRAINEE = 'cashier.trainee';

const openTraineeAccount: CaptureAction[] = [
  { fill: TRAINEE, placeholder: ACCOUNT_SEARCH },
  { waitFor: 'Showing 1–1 of 1' },
  { click: 'Edit', role: 'button', exact: true },
  { waitFor: 'Edit user' },
];

const openAvailability: CaptureAction[] = [
  { click: 'Availability', role: 'button', exact: true },
  { waitFor: "Include accounts that aren't active" },
];

const guide: TrainingGuide = {
  slug: 'users',
  tagline: 'The right people, with the right access, on the right days.',
  summary:
    "Users is where administrators open and close staff accounts, set each person's role and department, and reset forgotten passwords. The Availability tab shows who is in, busy or away on any day, so leave can be planned without leaving a clinic short and patients are not sent to doctors who are away.",
  highlights: [
    'Role-based access: each person sees only the pages their job needs.',
    "Suspend an account in seconds; a doctor's waiting patients move to colleagues.",
    'A staff calendar by day, week or month, with spreadsheet-style filters.',
    'Leave and time away planned ahead, with people back automatically after their last day.',
    "Everyone's status right now, and the power to change it for them.",
  ],
  lessons: [
    {
      slug: 'create-an-account',
      title: 'Create a staff account',
      goal: 'Give a new member of staff a username, a temporary password, and the role and department that decide what they can see.',
      roles: [ADMIN],
      minutes: 4,
      video: true,
      captureAs: 'admin',
      captureStart: '/users',
      steps: [
        {
          title: 'Check they have no account yet',
          detail: `On the **Accounts** tab of **Users**, type the username you plan to use, or the person's email, in **${ACCOUNT_SEARCH}**. If you see **No users match your search**, go ahead. Never give one person two accounts.`,
          capture: [{ fill: TRAINEE, placeholder: ACCOUNT_SEARCH }, { waitFor: 'No users match your search' }],
        },
        {
          title: 'Click New user',
          detail: 'Click **New user** at the top right. The **Add user** panel opens on the right.',
          shot: true,
          highlight: 'Username',
          capture: [{ click: 'New user', role: 'button' }, { waitFor: 'Add user' }],
        },
        {
          title: 'Enter the username and email',
          detail: `Type a **Username** of 3 to 32 letters, numbers, dots, dashes or underscores, for example ${TRAINEE}, and the person's **Email**. Staff can sign in with either.`,
          capture: [
            { fill: TRAINEE, label: 'Username' },
            { fill: `${TRAINEE}@example.com`, label: 'Email' },
          ],
        },
        {
          title: 'Set a temporary password',
          detail:
            'Type a **Password**, or click the eye at the right of the box to see what you typed. The rules under the box tick green as each is met: at least 12 characters, an upper-case letter, a lower-case letter, a number, a symbol or space, no run of 3 identical characters, no sequence like abcd or qwerty, and nothing from the username or email. Common passwords and ones found in data breaches are refused, so a few random words with a number work well, for example Kiwi-Lantern-4827. This password is temporary: the person chooses their own when they first sign in.',
          shot: true,
          highlight: 'A number',
          capture: [{ fill: 'Kiwi-Lantern-4827', label: 'Password' }],
        },
        {
          title: 'Choose the role and department',
          detail:
            'Pick the **Role**: it decides which pages the person sees, such as Receptionist, Accountant, Pharmacist or Doctor. Then pick the **Department** they work in, such as Reception or Finance.',
          shot: true,
          highlight: 'Reception',
          capture: [
            { choose: 'Receptionist', label: 'Role' },
            { choose: 'Reception', label: 'Department' },
          ],
        },
        {
          title: 'Click Add user',
          detail:
            'Click **Add user**. You see **User created** and the account appears in the list. If a box turns red, read the message under it, for example **Enter a valid email**.',
          shot: true,
          highlight: TRAINEE,
          capture: [
            { click: 'Add user', role: 'button' },
            { waitFor: 'User created' },
            { waitFor: 'Showing 1–1 of 1' },
          ],
        },
        {
          title: 'Hand over the password safely',
          detail:
            'Give the username and temporary password to the person privately, not in a group chat. When they sign in, **Choose a new password** opens first, and their account shows **Pending reset** until they have chosen their own.',
        },
      ],
      tips: [
        'Pick the role for the job, not for seniority: a senior nurse is still a Nurse.',
        'One account per person. Never share a login: every payment, result and note is recorded under the account that made it.',
      ],
    },
    {
      slug: 'change-role-or-department',
      title: "Change someone's role or department",
      goal: 'Move a member of staff to a new job or department, so their menus and lists change with them.',
      roles: [ADMIN],
      minutes: 2,
      captureAs: 'admin',
      captureStart: '/users',
      steps: [
        {
          title: 'Find the person',
          detail: `On the **Accounts** tab, type part of the username or email in **${ACCOUNT_SEARCH}**.`,
          capture: [{ fill: TRAINEE, placeholder: ACCOUNT_SEARCH }, { waitFor: 'Showing 1–1 of 1' }],
        },
        {
          title: 'Click Edit',
          detail:
            "Click **Edit** on the person's row. The **Edit user** panel opens with their details. Leave **New password** empty to keep their password.",
          shot: true,
          highlight: 'New password',
          capture: [{ click: 'Edit', role: 'button', exact: true }, { waitFor: 'Edit user' }],
        },
        {
          title: 'Pick the new role and department',
          detail:
            'Change **Role** and **Department**, for example to Accountant in Finance. The role decides the menus: reception see Patients, Billing and Services, and accountants also see Management.',
          shot: true,
          highlight: 'Finance',
          capture: [
            { choose: 'Accountant', label: 'Role' },
            { choose: 'Finance', label: 'Department' },
            { press: 'Tab' },
          ],
        },
        {
          title: 'Save the changes',
          detail:
            'Click **Save changes**. You see **User updated** and the row shows the new role and department. The person gets their new menus after they reload the page or sign in again.',
          shot: true,
          highlight: 'accountant',
          capture: [{ click: 'Save changes', role: 'button' }, { waitFor: 'User updated' }],
        },
      ],
      tips: [
        'Nobody can change their own role or status; ask another administrator.',
        'If someone cannot find a page they need, check their role here first.',
      ],
    },
    {
      slug: 'reset-a-password',
      title: 'Reset a forgotten password',
      goal: 'Give someone who is locked out a temporary password, and make sure they replace it.',
      roles: [ADMIN],
      minutes: 2,
      captureAs: 'admin',
      captureStart: '/users',
      steps: [
        {
          title: "Open the person's account",
          detail:
            'When someone clicks **Forgot password?** on the sign-in page, you get a **Password reset requested** notification; clicking it opens their account. Otherwise, search for their username or email on the **Accounts** tab and click **Edit** on their row.',
          capture: openTraineeAccount,
        },
        {
          title: 'Type a temporary password',
          detail:
            'Type it in **New password**; the eye at the right shows what you typed. The rules underneath tick green as each is met, the same as when you add someone. Give the person a temporary password they have not used before.',
          shot: true,
          highlight: 'New password',
          capture: [{ fill: 'Mango-Harbour-6153', label: 'New password' }],
        },
        {
          title: 'Save and check the status',
          detail:
            "Click **Save changes**. You see **User updated** and the account's status becomes **pending reset**, which shows the password was set by an administrator.",
          shot: true,
          highlight: 'pending reset',
          capture: [{ click: 'Save changes', role: 'button' }, { waitFor: 'User updated' }],
        },
        {
          title: 'Tell the person privately',
          detail:
            'Give the temporary password in person or by phone. When they sign in, they must choose their own password before they can do anything else; their account then shows **active** again.',
        },
      ],
      tips: [
        'Never ask staff for their password. If they forget it, reset it here.',
        'Do not set a new password and change Status in the same save: a new password always sets the status to pending reset.',
      ],
    },
    {
      slug: 'suspend-an-account',
      title: 'Suspend an account when someone leaves',
      goal: 'Stop a person signing in straight away, while keeping their history and the option to bring the account back.',
      roles: [ADMIN],
      minutes: 2,
      captureAs: 'admin',
      captureStart: '/users',
      steps: [
        {
          title: 'Open the account',
          detail: 'Search for the username or email on the **Accounts** tab and click **Edit** on the row.',
          capture: openTraineeAccount,
        },
        {
          title: 'Set the status',
          detail:
            'In **Status**, choose **Suspended** for a temporary stop, or **Inactive** for someone who has left. Both stop the person signing in. Leave **New password** empty.',
          shot: true,
          highlight: 'Save changes',
          capture: [{ choose: 'Suspended', label: 'Status' }],
        },
        {
          title: 'Save the change',
          detail:
            'Click **Save changes**. You see **User updated**, the status on the row changes and the counts at the top update.',
          shot: true,
          highlight: TRAINEE,
          capture: [{ click: 'Save changes', role: 'button' }, { waitFor: 'User updated' }],
        },
        {
          title: 'Know what happens next',
          detail:
            "Patients waiting for a suspended or inactive doctor are moved to other available doctors straight away. On the **Availability** calendar, the person's days show hatched and marked **Not working**.",
        },
        {
          title: 'Bring someone back',
          detail:
            'To restore access, edit the account and set **Status** to **Active**. Use **Delete** only for an account created by mistake: it cannot be undone from this page.',
        },
      ],
      tips: [
        "Suspend the account on the person's last working day, before they leave the building.",
        'You cannot suspend or delete your own account.',
      ],
    },
    {
      slug: 'availability-calendar',
      title: 'Plan cover with the availability calendar',
      goal: 'See who is available, busy or away on any day, week or month, and filter the calendar like a spreadsheet.',
      roles: [ADMIN],
      minutes: 5,
      video: true,
      captureAs: 'admin',
      captureStart: '/users',
      steps: [
        {
          title: 'Open the Availability tab',
          detail:
            'On **Users**, click **Availability**. **Calendar** is selected and shows this week: staff down the left with their **Role** and **Department**, days across the top, and today highlighted.',
          shot: true,
          highlight: 'Calendar',
          capture: openAvailability,
        },
        {
          title: 'Read the colours and icons',
          detail:
            'Each day shows a status with an icon and a colour: **Available** green, **Busy** amber, **On leave** blue and **Out of office** grey. Something that lasts only part of a day is listed with its times, such as **Busy 10:00–12:00**. Hatched days marked **Not working** belong to accounts that are suspended or inactive. The legend above the grid explains each one.',
          shot: true,
          highlight: 'Part of the day',
        },
        {
          title: 'Read the day headers',
          detail:
            'Under each date, the header counts who is away and who is busy, such as **2 away · 1 busy**, or says **Everyone around**. Hover over any day to read the full details and any note.',
        },
        {
          title: 'Switch between views',
          detail:
            'Under **View**, click **Day** for an hour-by-hour timeline with a line at the current time, **Week**, **Month** for one small square per day (a bar under the icon means part of the day), or **List** for every busy and away period in the month, with **From**, **Until**, **Length** and **Note**.',
          shot: true,
          highlight: 'Month',
          capture: [{ click: 'Month', role: 'radio' }],
        },
        {
          title: 'Move to other dates',
          detail:
            'Use the arrows either side of **Today** to go back or forward by a day, week or month, and **Today** to come back. Or pick a date in the date box to jump straight to it. The heading above the grid shows the dates on screen.',
          capture: [
            { click: 'Week', role: 'radio' },
            { click: 'Later', role: 'button' },
          ],
        },
        {
          title: 'Filter by role, department or name',
          detail:
            'Click the filter icon in the **Role**, **Department** or **Staff** column heading. Search the list, tick what to show, or use **Select all** and **Clear**, then click **Done**. The icon shows how many values are ticked.',
          shot: true,
          highlight: 'Select all',
          capture: [
            { click: 'Filter Role', role: 'button' },
            { click: 'Nurse', role: 'checkbox' },
          ],
        },
        {
          title: 'Filter by status',
          detail:
            "Click **Status** at the top right and tick, for example, **On leave** to see only who is away. Switch off **Include accounts that aren't active** to hide suspended and inactive accounts.",
          shot: true,
          highlight: 'Status',
          capture: [
            { click: 'Done', role: 'button' },
            { click: 'Filter Status', role: 'button' },
            { click: 'On leave', role: 'checkbox' },
            { click: 'Done', role: 'button' },
          ],
        },
        {
          title: 'Clear the filters when done',
          detail:
            'Open a filter and click **Clear** to show everyone again. Filters also reset when you leave the page.',
        },
      ],
      tips: [
        'Before approving leave, look at that week: the header counts show who is already away each day.',
        'When an account is not active, its status, such as Suspended, shows under the name.',
      ],
    },
    {
      slug: 'plan-leave',
      title: 'Plan leave or time away for someone',
      goal: "Record a colleague's leave or time out of the office from the calendar, so cover can be arranged and no patients are sent to them.",
      roles: [ADMIN],
      minutes: 4,
      video: true,
      captureAs: 'admin',
      captureStart: '/users',
      steps: [
        {
          title: 'Go to the right week',
          detail:
            'On **Users**, **Availability**, **Calendar**, use the arrows next to **Today** to reach the week the leave starts.',
          capture: [...openAvailability, { click: 'Later', role: 'button' }, { pause: 500 }],
        },
        {
          title: 'Click the first day away',
          detail:
            "Click the person's day where the leave starts. Their availability panel opens with **Plan leave or time away** already open and **First day away** set to that day. A day in the past opens the panel without the form; click **Plan leave or time away** to open it.",
          shot: true,
          highlight: 'Plan leave or time away',
          capture: [{ click: 'demo.accountant', role: 'button', nth: 2 }, { waitFor: 'First day away' }],
        },
        {
          title: 'Choose leave or out of office',
          detail:
            'Under **What kind?**, pick **On leave** for holidays, sick or study leave, or **Out of office** for work away from the clinic, such as training or outreach.',
          shot: true,
          highlight: 'What kind?',
          capture: [{ click: 'On leave', role: 'radio' }],
        },
        {
          title: 'Set the last day away',
          detail:
            'Pick the **Last day away**. The person becomes available again by themselves the day after. Leave it empty if you do not know yet; they then stay away until someone marks them available.',
        },
        {
          title: 'Add a note',
          detail:
            'Use **Note (optional)** for anything colleagues should know, such as who is covering. The note shows on the calendar and in the list.',
        },
        {
          title: 'Save the leave',
          detail:
            'Click **Save**. You see **Leave saved** (or **Time away saved**) and the calendar shows those days in the new colour. While the person is away, the system does not send them new patients.',
          shot: true,
          highlight: 'Leave saved',
          capture: [{ click: 'Save', role: 'button', exact: true }, { waitFor: 'Leave saved' }],
        },
        {
          title: 'Open the panel to change plans',
          detail:
            "Click any of the person's days to open the panel again. **Current and planned** lists their leave, busy spells and time away.",
          shot: true,
          highlight: 'Cancel',
          capture: [{ click: 'demo.accountant', role: 'button', nth: 2 }, { waitFor: 'Current and planned' }],
        },
        {
          title: 'Cancel or end a period',
          detail:
            'Click **Cancel** on a planned period, or **End now** on one that has started. You see **Availability updated**. To bring someone back early, click **Mark available now** at the top of the panel.',
          capture: [{ click: 'Cancel', role: 'button', exact: true }, { waitFor: 'Availability updated' }],
        },
      ],
      tips: [
        'Plan leave as soon as it is approved, so the calendar shows the gap before rotas are drawn up.',
        'Staff can set their own status from the chip in the top bar; you see the same calendar either way.',
      ],
    },
    {
      slug: 'right-now',
      title: 'See who is in right now and change a status',
      goal: "Check everyone's current status at a glance, and update it when someone phones in or is called away.",
      roles: [ADMIN],
      minutes: 3,
      captureAs: 'admin',
      captureStart: '/users',
      steps: [
        {
          title: 'Switch to Right now',
          detail:
            'On **Users**, **Availability**, click **Right now**. Every account is listed with its **Availability**, any note, and **Back**, when the person is expected back. Accounts that are not active also show their account status.',
          shot: true,
          highlight: 'Right now',
          capture: [
            { click: 'Availability', role: 'button', exact: true },
            { click: 'Right now', role: 'radio' },
            { waitFor: 'Back' },
          ],
        },
        {
          title: 'Find the person',
          detail: `Type part of the username or email in **${ACCOUNT_SEARCH}**, or pick a **Role**, for example doctor, to see only that group.`,
          capture: [{ fill: 'demo.pharmacist', placeholder: ACCOUNT_SEARCH }, { waitFor: 'Showing 1–1 of 1' }],
        },
        {
          title: 'Click Change',
          detail:
            "Click **Change** on the person's row. Their availability panel opens on the right and shows their current status.",
          shot: true,
          highlight: 'Busy for a while?',
          capture: [{ click: 'Change', role: 'button', exact: true }, { waitFor: 'Busy for a while?' }],
        },
        {
          title: 'Mark them busy for a while',
          detail:
            'Under **Busy for a while?**, click **30 minutes**, **1 hour**, **2 hours** or **Rest of the day**. A message confirms the person **is busy for 30 minutes**, and the list shows **Busy** and when they will be back. They become available again by themselves.',
          shot: true,
          highlight: 'Busy',
          capture: [{ click: '30 minutes', role: 'button' }, { waitFor: 'is busy for 30 minutes' }],
        },
        {
          title: 'Mark them available again',
          detail:
            'If they are back early, click **Change** again, then **Mark available now**. A message confirms the person **is available again**.',
          shot: true,
          highlight: 'demo.pharmacist',
          capture: [
            { click: 'Change', role: 'button', exact: true },
            { click: 'Mark available now', role: 'button' },
            { waitFor: 'is available again' },
          ],
        },
        {
          title: 'Plan longer absences ahead',
          detail:
            "For leave or a day out of the office, use **Plan leave or time away** in the same panel, or click the person's first day away on the **Calendar**.",
        },
      ],
      tips: [
        'A busy doctor still gets new patients when no other doctor is available; doctors on leave or out of office get none.',
        'Check Right now at the start of each shift, before reception starts checking patients in.',
      ],
    },
  ],
  faqs: [
    {
      question: 'Someone forgot their password. What do I do?',
      answer:
        'Ask them to click Forgot password? on the sign-in page: you get a Password reset requested notification that opens their account. Type a temporary password in New password and save. The account shows pending reset until they sign in, which makes them choose their own password first.',
    },
    {
      question: 'What is the difference between Suspended and Inactive?',
      answer:
        'Both stop the person signing in, and both show as Not working on the calendar. Use Suspended for a temporary stop and Inactive for someone who has left, so the list tells the story.',
    },
    {
      question: "What happens to a doctor's patients when they are suspended or on leave?",
      answer:
        'Patients waiting for that doctor are moved to other available doctors, and no new patients are sent to them until their account is active and they are back.',
    },
    {
      question: "Why can't I change my own role or status?",
      answer:
        'Nobody can change their own role or status or delete their own account; ask another administrator. You can still edit the rest of your own account in Users: the Role and Status boxes are simply locked. To change your own password, use Settings.',
    },
    {
      question: 'Who can create a super administrator?',
      answer: 'Only a super administrator can create, change or remove super administrator accounts.',
    },
    {
      question: 'Why do some rows on the calendar look hatched?',
      answer:
        "Those accounts are suspended or inactive, so they are shown as Not working. Switch off Include accounts that aren't active to hide them.",
    },
  ],
};

export default guide;
