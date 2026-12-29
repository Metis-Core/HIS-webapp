import { UserRoleEnum } from '@/enum/user.enum';
import type { CaptureAction, TrainingGuide } from '../types';

const { SUPER_ADMIN, ADMIN, DOCTOR, NURSE, RECEPTIONIST } = UserRoleEnum;

/** Filters the queue board to one patient and opens their visit. */
const openVisit = (search: string, patient: string): CaptureAction[] => [
  { fill: search, placeholder: 'Search patient' },
  { click: patient, role: 'link' },
];

const guide: TrainingGuide = {
  slug: 'queue',
  tagline: "Every patient's journey on one live board, from arrival to billing.",
  summary:
    'The queue board shows every open visit as it happens: which stage each patient is at, who is handling them and how long they have waited there. Open any visit to see its full care pathway, move the patient on, change their priority or give them to another doctor. Emergencies stay at the top of every list, so the sickest patient is always seen first.',
  highlights: [
    'A live board of every open visit, most urgent first.',
    'Waiting time counted from when the patient became ready for the stage.',
    "Each visit's care pathway, with call, start and finish times.",
    'Reception moves a patient to another doctor in a few clicks, with a reason.',
    'Priority changes need a reason and show in every queue at once.',
  ],
  lessons: [
    {
      slug: 'read-the-board',
      title: 'Read the queue board',
      goal: 'See at a glance who is waiting where, who is handling them and who needs attention first.',
      roles: [SUPER_ADMIN, ADMIN, DOCTOR, NURSE, RECEPTIONIST],
      minutes: 3,
      video: true,
      captureAs: 'admin',
      captureStart: '/queue',
      steps: [
        {
          title: 'Open the queue board',
          detail:
            'Doctors, nurses and reception: click **Queue** in the side bar. Administrators: open **Dashboard** and click the **Queue** tab. The board updates by itself as patients move.',
          shot: true,
          highlight: 'Queue',
          capture: [{ goto: '/dashboard' }, { click: 'Queue', role: 'button', exact: true }],
        },
        {
          title: 'Read the numbers at the top',
          detail:
            '**Total in queue** counts open visits. **Waiting** have not been seen at their current stage yet, **In progress** are being seen now and **Emergency** counts emergency patients.',
        },
        {
          title: 'Read a row from left to right',
          detail:
            '**Patient** shows the name, phone and priority. **Pathway** has one dot per stage: green is done, blue is now and grey is still to come, with the current stage written under it, such as Laboratory or Ward. **Handled by** shows the doctor, or the department such as Pharmacy, or "Unassigned". **Status** shows waiting, called or in service, and **Waiting at stage** shows how long they have waited.',
          shot: true,
          highlight: 'Waiting at stage',
        },
        {
          title: 'Spot who needs attention first',
          detail:
            'A red edge on the left marks an emergency and amber marks urgent. These patients sit at the top. After them come the patients who have waited longest at their stage.',
        },
        {
          title: 'Find one patient',
          detail:
            'Type a name in **Search patient**. Use **All stages** to show one stage, such as Triage or Pharmacy, and **All statuses** to show, for example, only patients in progress.',
          shot: true,
          highlight: 'Grace Namuli',
          capture: [{ fill: 'Namuli', placeholder: 'Search patient' }],
        },
        {
          title: 'Open the visit',
          detail:
            "Click the patient's name, or the eye icon (**View pathway**) at the end of the row. The visit page opens with the full care pathway.",
          shot: true,
          highlight: 'Care pathway',
          capture: [{ click: 'Grace Namuli', role: 'link' }],
        },
      ],
      tips: [
        'Look at the board at the start of a shift and whenever the waiting area is full, to see which stage is holding patients up.',
      ],
    },
    {
      slug: 'care-pathway',
      title: "Follow a visit's care pathway",
      goal: 'See where a patient has been, where they are now and how long each stage took.',
      roles: [SUPER_ADMIN, ADMIN, DOCTOR, NURSE, RECEPTIONIST],
      minutes: 3,
      captureAs: 'reception',
      captureStart: '/queue',
      steps: [
        {
          title: 'Open the visit',
          detail:
            "On the queue board, click the patient's name. You can also open a visit from **Open the current visit** at check-in or **About a patient visit** in a message.",
          shot: true,
          highlight: 'Currently at',
          capture: openVisit('Mugisha', 'Peter Mugisha'),
        },
        {
          title: 'Read the header',
          detail:
            'Under the name you see the triage colour and where the patient is now, for example "Currently at Laboratory — waiting". On the right: how many stages are done, the visit type and the visit status.',
        },
        {
          title: 'Follow the care pathway',
          detail:
            '**Care pathway** lists every stage in order, such as #1 · Triage, #2 · Consultation and #3 · Laboratory. Each stage shows its status and times: called, started and ended, how long the patient **Waited** and was **Served**, and by whom.',
          shot: true,
          highlight: 'Care pathway',
        },
        {
          title: 'Check the contact details',
          detail:
            'The card on the left shows the MRN, phone, email, location and insurance. Use it to call a patient who has left the waiting area.',
        },
        {
          title: 'See who the doctor is',
          detail:
            'The **Doctor** card shows the assigned doctor and how they were chosen: Assigned automatically, Assigned by staff or Taken by the doctor. Click **Message Dr … about this patient** to write to them about this visit.',
          shot: true,
          highlight: 'Message Dr',
        },
        {
          title: 'Message a team about this visit',
          detail:
            'Click **Message a team about this visit**, choose the **Team**, write your message and click **Send**. Everyone on duty in that team sees it, with a link back to this visit.',
          shot: true,
          highlight: 'Everyone on duty in the team sees this',
          capture: [{ click: 'Message a team about this visit', role: 'button' }],
        },
        {
          title: 'Go back to the board',
          detail:
            'Close the message box with the **X** if you are not sending anything, then click **Back to queue** at the top of the page.',
          capture: [{ press: 'Escape' }],
        },
      ],
      tips: ['Waited shows the time at each stage, so you can see exactly where a long visit was held up.'],
    },
    {
      slug: 'move-patients-on',
      title: 'Call, complete and skip stages',
      goal: 'Move patients through their stages correctly, so the next team sees them at the right time.',
      roles: [SUPER_ADMIN, ADMIN, DOCTOR, NURSE, RECEPTIONIST],
      minutes: 3,
      captureAs: 'admin',
      captureStart: '/queue',
      steps: [
        {
          title: 'Learn the stage statuses',
          detail:
            'Each stage is **waiting** (ready, not yet called), **called** (asked to come), **in service** (being seen) and then **completed** or **skipped**. When a stage ends, the next one in the pathway starts as called.',
        },
        {
          title: 'Call and start from your own list',
          detail:
            "Work from your department's list. In the Lab and Pharmacy lists, click **Call**, then **Start** when the patient sits down. Nurses click **Start triage**, which does both. Doctors click **Start** under **Consultations** → **Waiting**.",
        },
        {
          title: 'Complete the stage when you finish',
          detail:
            "Many stages finish by themselves: recording triage, signing the consultation, finishing the visit's lab tests or dispensing every prescription moves the patient on. Otherwise click **Complete** in your list, the tick icon (**Complete stage**) on the board, or **Mark complete** on the visit page, and confirm. The next stage is called and shows in that team's list.",
          shot: true,
          highlight: 'The next stage will be advanced',
          capture: [{ click: 'Complete stage', role: 'button', nth: 0 }],
        },
        {
          title: 'Not sure? Click Cancel',
          detail:
            "In the question box, **Cancel** leaves everything as it was. Completing cannot be undone, so check the patient's name first.",
          capture: [{ click: 'Cancel', role: 'button', exact: true }],
        },
        {
          title: 'Skip only when the stage is not needed',
          detail:
            'In department lists, **Skip** takes the patient off your list after you confirm, and moves them on to their next stage. The skipped stage does not come back, so use it only when the patient has gone or no longer needs that stage.',
        },
        {
          title: 'Remove a stage added by mistake',
          detail:
            'Reception and administrators can remove a stage: the bin icon (**Remove from queue**) on the board, or **Remove** on the visit page. Other staff ask reception to do it.',
          shot: true,
          highlight: 'Remove from queue',
        },
        {
          title: "Act only on your own team's stages",
          detail:
            'Each team moves its own stages: nurses and doctors for triage and consultation, the lab for laboratory, pharmacy for prescriptions, and reception or accounts for billing. Administrators can act on all of them. If a stage is not yours, a message says so and nothing changes.',
        },
      ],
      tips: [
        'A patient who does not answer when called may be outside or at another desk. Look for them before you skip.',
      ],
    },
    {
      slug: 'change-priority',
      title: "Change a patient's priority",
      goal: "Raise or lower a patient's triage colour, with a reason, so every queue shows how sick they are.",
      roles: [SUPER_ADMIN, ADMIN, DOCTOR, NURSE],
      minutes: 2,
      captureAs: 'nurse',
      captureStart: '/queue',
      steps: [
        {
          title: "Open the patient's visit",
          detail: 'Find the patient on the queue board and click their name.',
          capture: openVisit('Namuli', 'Grace Namuli'),
        },
        {
          title: 'Find the Triage colour card',
          detail:
            'On the left, under the **Doctor** card, **Triage colour** shows the current colour. Changes apply to every open stage of this visit.',
          shot: true,
          highlight: 'Changes apply to every open stage',
        },
        {
          title: 'Pick the new colour',
          detail: 'Open **Colour** and choose **Red — immediate**, **Yellow — urgent** or **Green — can wait**.',
          shot: true,
          highlight: 'Red — immediate',
          capture: [{ choose: 'Red — immediate', label: 'Colour' }],
        },
        {
          title: 'Give a short reason',
          detail:
            'Type why in **Reason**, for example "Breathing faster than at triage". The reason is kept with the change.',
          shot: true,
          highlight: 'Update priority',
          capture: [{ fill: 'Breathing faster than at triage', placeholder: 'e.g. Deteriorating vitals' }],
        },
        {
          title: 'Click Update priority',
          detail:
            'The button works once the colour is different and the reason has at least three letters. You see "Priority updated in every queue", and the patient moves up or down in every list.',
        },
        {
          title: 'Tell the doctor',
          detail:
            'For a patient who is getting worse, also tell the doctor straight away, in person or with **Message Dr … about this patient**.',
        },
      ],
      tips: [
        'Triage raises the colour by itself from the acuity level. Use this card to lower it, or to raise it between stages.',
      ],
    },
    {
      slug: 'assign-doctor',
      title: 'Assign or change the doctor',
      goal: 'Give a waiting patient to the right doctor, or let the system choose one.',
      roles: [SUPER_ADMIN, ADMIN, RECEPTIONIST],
      minutes: 3,
      video: true,
      captureAs: 'reception',
      captureStart: '/queue',
      steps: [
        {
          title: "Open the patient's visit",
          detail: 'Find the patient on the queue board and click their name.',
          capture: openVisit('Namuli', 'Grace Namuli'),
        },
        {
          title: 'Read the Doctor card',
          detail:
            'The **Doctor** card shows who will see the patient and how they were chosen. "No doctor yet" means the patient is given a doctor automatically once triage is done and a doctor is free.',
          shot: true,
          highlight: 'Change doctor',
        },
        {
          title: 'Click Change doctor',
          detail:
            'Click **Change doctor**, or **Pick doctor** when nobody is assigned. **Move patient to a doctor** opens.',
          shot: true,
          highlight: 'Search doctors',
          capture: [{ click: 'Change doctor', role: 'button' }],
        },
        {
          title: 'Pick the doctor',
          detail:
            'Click **Doctor** and choose from the list. Each name shows how many patients are waiting for them, or that they are busy, on leave or out of office. A doctor on leave or out of office cannot take the patient.',
        },
        {
          title: 'Give the reason',
          detail: 'Type why in **Reason**, for example "Patient asked for Dr Namutebi". A reason is required.',
          shot: true,
          highlight: 'Move patient',
          capture: [{ fill: 'Patient asked to see this doctor', placeholder: 'e.g. patient asked for Dr Namutebi' }],
        },
        {
          title: 'Click Move patient',
          detail:
            'You see "Patient moved to Dr …". The new doctor is told, and so is the doctor who had the patient. If a red message appears, pick another doctor or add the reason.',
        },
        {
          title: 'Or let the system choose',
          detail:
            'Click **Auto-assign** instead. The patient goes to an available doctor with the fewest patients waiting, and you see "Doctor assigned".',
          shot: true,
          highlight: 'Auto-assign',
          capture: [{ click: 'Cancel', role: 'button', exact: true }],
        },
      ],
      tips: [
        'A patient who asks for a doctor by name at check-in is given to that doctor straight away. Use this card only when plans change.',
      ],
    },
  ],
  faqs: [
    {
      question: "I can't see the queue board in my side bar.",
      answer:
        'Doctors, nurses and reception have **Queue** in the side bar. Administrators open it from **Dashboard** → **Queue**. Other roles reach a visit from links such as **About a patient visit** in Messages, and every visit page has **Back to queue**.',
    },
    {
      question: 'How is the waiting time worked out?',
      answer:
        'From the moment the patient became ready for their current stage, usually when the previous stage finished, not from when they arrived.',
    },
    {
      question: 'Why is a patient who came later at the top?',
      answer:
        'Patients are sorted by urgency first. A red or yellow triage colour, or an emergency, moves them up. After that, the longest wait comes first.',
    },
    {
      question: 'Who can move a patient to another doctor?',
      answer:
        "Reception and administrators, with **Change doctor** on the visit page. Doctors cannot open a colleague's patient, so they ask reception to move the patient.",
    },
    {
      question: 'What happens to my patients if I go on leave?',
      answer:
        'Patients waiting for you are given to other doctors straight away, and you get a notification for each patient that moved.',
    },
    {
      question: 'I completed a stage by mistake. Can I undo it?',
      answer:
        "No. Completing and skipping cannot be undone, so check the name before you confirm. If it happens, tell the team at the patient's next stage so they know.",
    },
  ],
};

export default guide;
