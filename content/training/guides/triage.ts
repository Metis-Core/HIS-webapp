import { UserRoleEnum } from '@/enum/user.enum';
import type { CaptureAction, TrainingGuide } from '../types';

const { SUPER_ADMIN, ADMIN, DOCTOR, NURSE } = UserRoleEnum;

const TRIAGE_STAFF = [SUPER_ADMIN, ADMIN, NURSE, DOCTOR];

const fillVitals = (vitals: Record<string, string>): CaptureAction[] =>
  Object.entries(vitals).map(([label, value]) => ({ fill: value, label }));

const guide: TrainingGuide = {
  slug: 'triage',
  tagline: 'Record vital signs in one form and send patients straight on.',
  summary:
    "Triage gives nurses one list of patients waiting to be checked and one form for the complaint, vital signs and acuity. Saving sends the patient straight on to an available doctor, and the acuity sets the triage colour that every department sees. Each triage stays on the patient's record and shows on the doctor's screen.",
  highlights: [
    'One waiting list for the triage desk, most urgent first.',
    'Temperature, pulse, breathing, SpO₂, blood pressure, weight, height and pain on one form.',
    'Saving sends the patient to the available doctor with the fewest patients waiting.',
    'Acuity sets the triage colour every department sees.',
    "Every triage is kept on the patient's record.",
  ],
  lessons: [
    {
      slug: 'waiting-list',
      title: 'Find patients waiting for triage',
      goal: 'Open the triage desk and know who to see next.',
      roles: TRIAGE_STAFF,
      minutes: 2,
      captureAs: 'nurse',
      captureStart: '/patients?tab=triage',
      steps: [
        {
          title: 'Open Triage & check-in',
          detail:
            'Click **Patients** in the side bar, then the **Triage & check-in** tab. Nurses can also click **Check in a patient** on the Dashboard.',
          shot: true,
          highlight: 'Triage & check-in',
          capture: [{ click: 'Triage & check-in', role: 'button' }],
        },
        {
          title: 'Read the numbers',
          detail:
            '**Waiting in queue** and **In service** count the patients on your list. **Critical (L1-L2)** and **Referred** count triage records with those results.',
        },
        {
          title: 'Read the Waiting queue',
          detail:
            'The **Waiting queue** tab lists each patient with their number, name and MRN, their triage colour if they have one, their status (waiting, called or in service) and how long ago they joined the list.',
          shot: true,
          highlight: 'Waiting queue',
        },
        {
          title: 'See the most urgent patient first',
          detail:
            'Patients with a red or yellow colour, such as emergencies, are at the top. After them, whoever came first is first.',
        },
        {
          title: 'Check in a walk-in from here',
          detail:
            'Nurses also see **Check in a registered patient** on the left. Use it when a registered patient comes straight to you; the Patients & check-in guide shows how.',
        },
      ],
      tips: ['The list updates by itself as reception checks patients in. You do not need to refresh the page.'],
    },
    {
      slug: 'triage-a-patient',
      title: 'Triage a patient and send them on',
      goal: 'Record the complaint, vital signs and acuity, and pass the patient on to a doctor in one save.',
      roles: TRIAGE_STAFF,
      minutes: 5,
      video: true,
      captureAs: 'nurse',
      captureStart: '/patients?tab=triage',
      steps: [
        {
          title: 'Open the Waiting queue',
          detail: 'In **Patients**, click **Triage & check-in**. The **Waiting queue** tab opens.',
          capture: [{ click: 'Triage & check-in', role: 'button' }],
        },
        {
          title: 'Click Start triage',
          detail:
            "Click **Start triage** on the patient's row. The patient is called and marked in service, and the **New triage** form opens with their name filled in.",
          shot: true,
          highlight: 'When triage is completed',
          capture: [{ click: 'Start triage', role: 'button', nth: 0 }, { waitFor: 'When triage is completed' }],
        },
        {
          title: 'Check it is the right patient',
          detail:
            "The **Patient** box shows the name and MRN. Ask the patient their name and date of birth before you go on. The note at the bottom says the patient joins the doctor's queue when triage is completed.",
        },
        {
          title: 'Type the chief complaint',
          detail:
            'In **Chief complaint**, write the main problem in the patient\'s words and how long it has lasted, for example "Cough and runny nose for 4 days". This box is required.',
          capture: [{ fill: 'Cough and runny nose for 4 days', placeholder: 'Fever and headache for 3 days' }],
        },
        {
          title: 'Record the vital signs',
          detail:
            'Fill in **Temp °C**, **Heart rate**, **Resp rate**, **SpO₂ %**, **BP systolic** and **BP diastolic**, then **Weight kg**, **Height cm** and **Pain (0-10)**. Type numbers only, with a dot for decimals such as 37.8. Press Tab to jump to the next box.',
          shot: true,
          highlight: 'Temp °C',
          capture: fillVitals({
            'Temp °C': '37.8',
            'Heart rate': '92',
            'Resp rate': '20',
            'SpO₂ %': '97',
            'BP systolic': '128',
            'BP diastolic': '82',
          }),
        },
        {
          title: 'Choose the acuity',
          detail:
            'Open **Acuity** and choose a level. LEVEL 1 is the most urgent and LEVEL 5 the least. LEVEL 1 and 2 make the patient Red, LEVEL 3 Yellow, and LEVEL 4 and 5 Green. The box starts empty: the triage can only be saved once you choose, and "Choose the acuity" appears if you forget.',
          shot: true,
          highlight: 'LEVEL 4',
          capture: [{ choose: 'LEVEL 4', label: 'Acuity' }],
        },
        {
          title: 'Check consciousness and status',
          detail:
            '**Consciousness** starts at ALERT; change it if the patient responds only to voice or pain, or not at all. Leave **Status** on COMPLETED to send the patient on. REFERRED also sends them on and is counted under Referred.',
        },
        {
          title: 'Note allergies and your findings',
          detail:
            'Write any allergy in **Allergies noted**, for example "Penicillin: rash". Add anything else the doctor should know in **Assessment notes**.',
        },
        {
          title: 'Click Record triage',
          detail: 'Check the numbers once more, then click **Record triage** at the bottom of the form.',
          shot: true,
          highlight: 'Record triage',
        },
        {
          title: 'Check the patient has moved on',
          detail:
            'You see "Triage recorded — queue advanced" and the patient leaves your list. A patient who came to see a doctor goes to the doctor they asked for at check-in, or else to an available doctor with the fewest patients waiting. Others go on to their next stage, such as the lab.',
          shot: true,
          highlight: 'Waiting queue',
          capture: [{ click: 'Record triage', role: 'button', exact: true }, { waitFor: 'Triage recorded' }],
        },
      ],
      tips: [
        'Closed the form by mistake? The patient stays on your list as in service. Click **Start triage** again; nothing was saved.',
        "Allergies you note show in red on the doctor's **Latest triage** card.",
      ],
    },
    {
      slug: 'edit-triage',
      title: 'Correct or finish a triage record',
      goal: 'Fix a mistake in a saved triage, or finish one you paused.',
      roles: TRIAGE_STAFF,
      minutes: 2,
      captureAs: 'nurse',
      captureStart: '/patients?tab=triage',
      steps: [
        {
          title: 'Open Triage records',
          detail:
            'In **Patients** → **Triage & check-in**, click the **Triage records** tab. It lists every triage with the patient, chief complaint, acuity, vital signs and status.',
          shot: true,
          highlight: 'Triage records',
          capture: [
            { click: 'Triage & check-in', role: 'button' },
            { click: 'Triage records', role: 'button' },
          ],
        },
        {
          title: 'Find the record',
          detail:
            "Look for the patient's name and the complaint. Use **Previous** and **Next** under the list for older records.",
        },
        {
          title: 'Click Edit',
          detail:
            'Click **Edit** at the end of the row. **Edit triage** opens with everything filled in. The patient cannot be changed here.',
          shot: true,
          highlight: 'Edit triage',
          capture: [{ click: 'Edit', role: 'button', exact: true, nth: 0 }],
        },
        {
          title: 'Correct the values',
          detail: 'Change what was wrong, for example a temperature typed as 3.8 instead of 38.',
        },
        {
          title: 'Finish a paused triage',
          detail:
            'Was the triage saved with **Status** IN PROGRESS? The patient is still on your list. Change **Status** to COMPLETED, or REFERRED, to send them on.',
        },
        {
          title: 'Click Save changes',
          detail: 'Click **Save changes**. You see "Triage updated".',
          shot: true,
          highlight: 'Save changes',
        },
      ],
      tips: [
        'To fix a mistake, edit the first triage instead of starting a second one, so the doctor sees one clear record.',
      ],
    },
    {
      slug: 'urgent-patients',
      title: 'Triage emergencies and patients who get worse',
      goal: 'Keep the sickest patients at the top of every queue.',
      roles: TRIAGE_STAFF,
      minutes: 3,
      steps: [
        {
          title: 'Spot emergencies in your list',
          detail:
            'A patient checked in as an emergency has a red badge such as **Red · immediate**, and an emergency number. They sit at the top of your list and of every queue.',
          shot: true,
          highlight: 'Red · immediate',
        },
        {
          title: 'Triage them first',
          detail:
            'Click **Start triage** for the emergency before anyone else. Record what you can quickly: the chief complaint is the only required box.',
        },
        {
          title: 'Choose LEVEL 1 or LEVEL 2',
          detail:
            'For a critically ill patient, choose **LEVEL 1** or **LEVEL 2** under **Acuity**. The patient is Red in every queue as soon as you save.',
          shot: true,
          highlight: 'Acuity',
        },
        {
          title: 'Let the acuity raise the colour',
          detail:
            'Saving triage can make a patient more urgent, never less. If reception chose Yellow and you record LEVEL 2, the patient turns Red.',
        },
        {
          title: 'Lower the colour only with a reason',
          detail:
            'If the patient is less sick than first thought, open their visit from the queue board. In **Triage colour**, choose the new **Colour**, type a **Reason** and click **Update priority**.',
        },
        {
          title: 'Tell the doctor about any change',
          detail:
            'For a patient who gets worse after triage, also tell the doctor in person, or with **Message Dr … about this patient** on the visit page.',
        },
      ],
      tips: ['Emergencies always go through triage, even if the triage box was unticked at check-in.'],
    },
  ],
  faqs: [
    {
      question: 'Can I send a patient to the lab or pharmacy from triage?',
      answer:
        'No. Triage passes the patient on to a doctor, and only doctors send patients to the lab, radiology, pharmacy or surgery.',
    },
    {
      question: 'Which doctor gets the patient?',
      answer:
        'The doctor the patient asked for at check-in, if any. Otherwise an available doctor with the fewest patients waiting. Busy doctors get new patients only when nobody else is available.',
    },
    {
      question: 'The patient left before I could triage them.',
      answer:
        'Ask reception to remove them from the triage queue. Only reception and administrators can remove a patient from a queue.',
    },
    {
      question: 'Why does the form say "Choose the acuity"?',
      answer:
        'Every triage needs an acuity level, and the form does not pick one for you. Choose LEVEL 1 or 2 (Red) for critical patients, LEVEL 3 (Yellow) for urgent ones and LEVEL 4 or 5 (Green) for patients who can safely wait.',
    },
    {
      question: 'Where does the doctor see my triage?',
      answer:
        "In the consultation, on the **Latest triage** card with your complaint, vital signs, allergies and notes, and on the patient's record under **Triage**.",
    },
    {
      question: 'What do the acuity levels mean?',
      answer:
        'LEVEL 1 and 2 are critical (Red), LEVEL 3 is urgent (Yellow), and LEVEL 4 and 5 can wait (Green). The colour shows in every queue.',
    },
  ],
};

export default guide;
