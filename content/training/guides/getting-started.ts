import { UserRoleEnum } from '@/enum/user.enum';
import type { TrainingGuide } from '../types';

const EVERYONE = Object.values(UserRoleEnum);

const guide: TrainingGuide = {
  slug: 'getting-started',
  tagline: 'Sign in, find your way and get help on every page.',
  summary:
    'Everything you need for your first day: signing in, finding your work in the side bar and keeping your account safe. One click on your status chip tells colleagues whether you can take patients, and leave you plan ahead starts and ends by itself. Help is one click away on every page, with short lessons written for your role.',
  highlights: [
    'The side bar shows only the modules your role uses.',
    'The ? button on every page opens the guide for that screen.',
    'One click shows colleagues you are available, busy or away.',
    'Change your own password at any time; other devices are signed out.',
  ],
  lessons: [
    {
      slug: 'sign-in',
      title: 'Sign in and open your workspace',
      goal: 'Sign in with your own account and reach your dashboard.',
      roles: EVERYONE,
      minutes: 3,
      captureAs: 'reception',
      captureStart: '/dashboard',
      steps: [
        {
          title: 'Open the sign-in page',
          detail:
            'Open the address your hospital gave you in your web browser. The page says **Sign in** and "Enter your credentials to continue". If you are still signed in from before, your work opens straight away.',
        },
        {
          title: 'Type your username or email',
          detail:
            'Click **Username or email** and type the username your administrator gave you, or your work email. Type it exactly, with no spaces before or after.',
        },
        {
          title: 'Type your password',
          detail:
            'Click **Password** and type your password. It shows as dots; click the eye at the right of the box to check what you typed, and click it again to hide it. Capital letters matter, so check that Caps Lock is off.',
        },
        {
          title: 'Click Sign in',
          detail:
            'Click the green **Sign in** button. If the details are wrong, a red message appears under the password: type both again carefully. After too many wrong tries in a row, you have to wait a little before trying again.',
        },
        {
          title: 'Choose your role',
          detail:
            'The page "Choose a role to continue" opens. Click the card for your role, for example **Receptionist** or **Nurse**. Cards with a lock belong to other roles and cannot be opened. Administrators can open any role to see exactly what it sees.',
          shot: true,
          highlight: 'Receptionist',
          capture: [{ goto: '/' }],
        },
        {
          title: 'Check your dashboard',
          detail:
            'Your **Dashboard** opens. At the top, **Getting started** shows the lessons for your role, and **Continue** opens the next one. The numbers below show registered patients, patients in the queue, active consultations and your unread alerts. **Patient flow** lists who is in the queue now and how long they have waited. Reception and nurses also have **Check in a patient** here.',
          shot: true,
          highlight: 'Patient flow',
          capture: [{ click: 'Receptionist', role: 'button' }],
        },
        {
          title: 'Choose your own password the first time',
          detail:
            'New account, or did an administrator reset your password? After you sign in with the temporary password, **Choose a new password** opens before anything else. Type the temporary password, then your new password twice, and click **Save and continue**. The rules under the boxes tick green as you meet them, and the eye at the right of each box shows what you typed.',
        },
      ],
      tips: [
        'Never share your password or let a colleague work under your name. The system records who did what.',
        'Administrators can change role at any time: click your initial at the top right, then **Switch role**.',
      ],
    },
    {
      slug: 'find-your-way',
      title: 'Find your way around the screen',
      goal: 'Move between modules, read the top bar and work with drawers and long lists.',
      roles: EVERYONE,
      minutes: 3,
      video: true,
      captureAs: 'nurse',
      captureStart: '/dashboard',
      steps: [
        {
          title: 'Look at the side bar',
          detail:
            'The side bar on the left lists the modules for your role. Reception sees Dashboard, Patients, Billing, Services and Messages. Nurses and doctors see clinical modules such as Consultations, Lab and Pharmacy. Everyone has **Messages** and **Learning centre**. The page you are on is shaded green.',
        },
        {
          title: 'Open a module',
          detail:
            'Click a module, for example **Messages**. The page opens and its name shows at the top left of the top bar. A red number next to a module counts what is unread there.',
          shot: true,
          highlight: 'Messages',
          capture: [{ click: 'Messages', role: 'link' }],
        },
        {
          title: 'Make the side bar narrower',
          detail:
            'Need more room for a long list? Click the double arrow at the bottom of the side bar. Only the icons stay; point at an icon to see its name. Click the arrow again to open the side bar. This computer remembers your choice.',
          shot: true,
          highlight: 'Expand sidebar',
          capture: [{ click: 'Collapse sidebar', role: 'button' }],
        },
        {
          title: 'Read the top bar',
          detail:
            'From left to right: the page name, your status chip (for example **Available**), the **?** help button, the bell for notifications, and a round badge with your initial that opens your menu.',
          shot: true,
          highlight: 'Availability',
          capture: [{ click: 'Expand sidebar', role: 'button' }],
        },
        {
          title: 'Open and close a drawer',
          detail:
            'Forms open in a panel on the right called a drawer, for example **My availability** when you click your status chip. The page behind stays as it was. Close the drawer with the **X** at the top, the Esc key or a click on the grey area. Anything typed but not saved is lost.',
          shot: true,
          highlight: 'My availability',
          capture: [{ click: 'Availability', role: 'button' }],
        },
        {
          title: 'Move through long lists',
          detail:
            'Lists show the newest first, one page at a time. Under a list you see, for example, "Showing 1–20 of 312". Click **Next** and **Previous** to change page.',
          shot: true,
          highlight: 'Next',
          capture: [{ press: 'Escape' }, { click: 'Patients', role: 'link', exact: true }],
        },
      ],
      tips: [
        'On a phone or small tablet the side bar is hidden. Tap the three-line button at the top left to open it.',
        'A page that says "Your role doesn\'t have access to this page" belongs to another team. Ask your administrator if you need it for your work.',
      ],
    },
    {
      slug: 'get-help',
      title: 'Get help on any page',
      goal: 'Open the guide for the page you are on, and find any lesson in the Learning centre.',
      roles: EVERYONE,
      minutes: 2,
      captureAs: 'reception',
      captureStart: '/patients',
      steps: [
        {
          title: 'Find the ? button',
          detail:
            'Every page has a round **?** button in the top bar, between your status chip and the bell. Point at it to see which guide it opens, for example "Help and training: Patients & check-in".',
          shot: true,
          highlight: 'Help and training: Patients & check-in',
        },
        {
          title: 'Click it to open the guide',
          detail:
            'The **Learning centre** opens on its own screen, at the guide for the page you were on. It starts with what the module does, followed by short lessons of a few minutes each. The column on the left lists the lessons, with a tick for each one you have done.',
          shot: true,
          highlight: 'Learning centre',
          capture: [{ click: 'Help and training', role: 'link' }],
        },
        {
          title: 'Follow a lesson step by step',
          detail:
            'Each lesson lists the steps in order, with the words on the buttons in bold. Many steps have a picture of the screen with the button outlined, and the main tasks have a short video. Keep your work open in another browser tab and follow along.',
        },
        {
          title: 'Browse all your guides',
          detail:
            'Click **Learning centre** at the top left. **Your path** lists the guides for your role in the order to learn them, with how many lessons you have done, and **All modules** lists every guide. The search box at the top finds a lesson by what you want to do. You can also open it from the side bar or from your Dashboard.',
          shot: true,
          highlight: 'Learning centre',
          capture: [{ click: 'Learning centre', role: 'link' }],
        },
        {
          title: 'Check the common questions',
          detail:
            'Each guide ends with questions staff often ask, with practical answers. Look there before you call for help.',
        },
        {
          title: 'Pick up where you left off',
          detail:
            'Your **Dashboard** has a **Getting started** panel with your path, how many lessons you have done and **Continue** for the next one. **Hide** puts it away; bring it back with **Show Getting started on my dashboard** on the Learning centre home.',
        },
        {
          title: 'Go back to your work',
          detail:
            'Click **Back to work** at the top right of the Learning centre. You return to the page you came from, with the same page number and filters.',
        },
      ],
      tips: [
        'Starting in a new role, or covering for a colleague? Do the lessons for that module before your shift.',
        'On the Dashboard and Settings pages, the **?** button opens this Getting started guide.',
        'New staff can read **New here? How to get started** under the sign-in form before they have an account.',
      ],
    },
    {
      slug: 'set-availability',
      title: 'Set your availability',
      goal: 'Tell colleagues when you are busy or away, so patients go to someone who can see them.',
      roles: EVERYONE,
      minutes: 3,
      video: true,
      captureAs: 'nurse',
      captureStart: '/dashboard',
      steps: [
        {
          title: 'Check your status chip',
          detail:
            'The chip in the top bar shows your status. Green **Available** means you can take patients. Amber means **Busy**, **On leave** or **Out of office**, with the time or day it ends.',
          shot: true,
          highlight: 'Availability',
        },
        {
          title: 'Click the chip',
          detail:
            '**My availability** opens on the right. The box at the top says what your status means now, for example "You\'re available. New patients can be assigned to you."',
          capture: [{ click: 'Availability', role: 'button' }],
        },
        {
          title: 'Busy for a while? Pick how long',
          detail:
            'Under **Busy for a while?**, click **30 minutes**, **1 hour**, **2 hours** or **Rest of the day**. The chip turns amber and shows when it ends. You become available again by yourself when the time is up.',
          shot: true,
          highlight: '1 hour',
        },
        {
          title: 'Plan leave or time away',
          detail:
            'Click **Plan leave or time away**. Choose **On leave** or **Out of office**, then the **First day away** and the **Last day away**. Leave the last day empty if you do not know it yet. Add a **Note (optional)** and click **Save**. You see "Leave saved" or "Time away saved".',
          shot: true,
          highlight: 'First day away',
          capture: [{ click: 'Plan leave or time away', role: 'button' }],
        },
        {
          title: 'Check what is planned',
          detail:
            'Under **Current and planned**, each period is marked **Now** or **Planned**. Click **Cancel** to remove a planned period, or **End now** to stop one that has started.',
          shot: true,
          highlight: 'Cancel',
        },
        {
          title: 'Back early? Mark yourself available',
          detail:
            "While you are busy or away, the drawer shows **I'm available again** at the top. Click it and the chip turns green.",
        },
      ],
      tips: [
        'Doctors: when you go on leave or out of office, patients waiting for you are shared out to other doctors straight away.',
        'You come back by yourself the day after your last day away. For doctors, Busy means new patients go to available colleagues first.',
      ],
    },
    {
      slug: 'password-and-profile',
      title: 'Change your password and profile',
      goal: 'Keep your account safe with your own password, and check your profile details.',
      roles: EVERYONE,
      minutes: 3,
      captureAs: 'reception',
      captureStart: '/dashboard',
      steps: [
        {
          title: 'Open your menu',
          detail:
            'Click the round badge with your initial at the far right of the top bar. A menu opens with your name and role, **Settings** and **Logout**.',
          shot: true,
          highlight: 'Settings',
          capture: [{ click: 'd', exact: true }],
        },
        {
          title: 'Click Settings',
          detail:
            '**Settings** opens on the **Profile** tab with your username, email, role and department. Below them you see your account **Status**, when your password was last changed and when you joined.',
          shot: true,
          highlight: 'Profile',
          capture: [{ click: 'Settings', role: 'button', exact: true }, { press: 'Escape' }],
        },
        {
          title: 'Check your account status',
          detail:
            '**Status** shows Active. Anyone with a temporary password from an administrator chooses their own when they sign in, before they reach this page.',
        },
        {
          title: 'Open the Security tab',
          detail: 'Click **Security** next to Profile. You see **Change password** with three boxes.',
          shot: true,
          highlight: 'Security',
          capture: [{ click: 'Security', role: 'button', exact: true }],
        },
        {
          title: 'Type your current password',
          detail: 'In **Current password**, type the password you signed in with today.',
        },
        {
          title: 'Choose a new password',
          detail:
            'In **New password**, type a new password, different from your current one. The rules under the boxes tick green as you meet them: at least 12 characters, an upper-case letter, a lower-case letter, a number and a symbol or space, no run of 3 identical characters, no sequence like abcd, 4321 or qwerty, and nothing from your username, email or name. Common passwords and ones found in data breaches are refused. The eye at the right of each box shows what you typed.',
          shot: true,
          highlight: 'A number',
        },
        {
          title: 'Confirm it and click Update password',
          detail:
            'Type the same password in **Confirm new password**; it says **Passwords match** when they agree. Click **Update password**. You see "Password updated — other devices have been signed out" and you stay signed in here.',
        },
        {
          title: 'Change your username if needed',
          detail:
            'On **Profile**, edit **Username**. A **Current password (to confirm)** box appears: type your password and click **Save changes**. Only an administrator can change your email.',
        },
      ],
      tips: [
        'Pick something long that you can remember, such as three words and a number. Never write it on the desk or the computer.',
        'Think someone knows your password? Change it now. That signs you out on every other computer and phone.',
      ],
    },
    {
      slug: 'sign-out',
      title: 'Sign out safely',
      goal: 'Close your session so nobody can work under your name.',
      roles: EVERYONE,
      minutes: 1,
      captureAs: 'reception',
      captureStart: '/dashboard',
      steps: [
        {
          title: 'Save what you are working on',
          detail: 'Finish or save any open form first. Closing a drawer without saving loses what you typed.',
        },
        {
          title: 'Click your initial',
          detail: 'Click the round badge at the far right of the top bar. The menu shows your name and role.',
          shot: true,
          highlight: 'Logout',
          capture: [{ click: 'd', exact: true }],
        },
        {
          title: 'Click Logout',
          detail: 'Click **Logout** in red at the bottom of the menu. The **Sign in** page opens.',
          shot: true,
          highlight: 'Sign in',
          capture: [{ click: 'Logout', role: 'button' }, { waitFor: 'Enter your credentials to continue' }],
        },
        {
          title: 'Leave the screen ready',
          detail:
            'Check that the screen shows **Sign in** before you walk away. The next person signs in with their own account.',
        },
      ],
      tips: [
        'Always sign out on a shared computer, even for a short break.',
        'Used a computer outside work, or lost your phone? Change your password in **Settings** → **Security** to sign out everywhere else.',
      ],
    },
  ],
  faqs: [
    {
      question: 'I forgot my password. What should I do?',
      answer:
        'Click **Forgot password?** on the sign-in page, type your username or email and click **Send request**. Your administrators are told straight away. They give you a temporary password, and when you sign in with it you choose your own.',
    },
    {
      question: "Why can't colleagues find me in Messages?",
      answer:
        'Colleagues search by part of your username, and only active accounts are listed. Your account becomes active once you sign in and choose your own password, so if you have never signed in, do that first.',
    },
    {
      question: 'A module my colleague uses is missing from my side bar.',
      answer:
        'The side bar shows only the modules for your role. If you need another module for your work, ask your administrator to check your role.',
    },
    {
      question: 'Does Busy stop me from getting patients?',
      answer:
        'Not completely. New patients go to available doctors first, but if every doctor is busy you can still be given one. Choose **On leave** or **Out of office** when you truly cannot see patients.',
    },
    {
      question: 'I am an administrator. How do I see what a nurse sees?',
      answer:
        'Click your initial at the top right, then **Switch role**, and choose **Nurse**. Your menu then says "Viewing as nurse". Use **Switch role** again to go back.',
    },
    {
      question: 'What does the number on the bell mean?',
      answer:
        'It counts your unread notifications. The Notifications & messages guide shows how to catch up quickly and in the right order.',
    },
  ],
};

export default guide;
