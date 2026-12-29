import { UserRoleEnum } from '@/enum/user.enum';
import type { CaptureAction, TrainingGuide } from '../types';

const { SUPER_ADMIN, ADMIN, DOCTOR, NURSE, RECEPTIONIST, PHARMACIST, ACCOUNTANT } = UserRoleEnum;

/** Types text one key at a time, for boxes that cannot be filled by label (the phone box, patient pickers). */
const keys = (text: string): CaptureAction[] => Array.from(text, (key) => ({ press: key }));

/** Picks a registered patient in the "Check in a registered patient" card and opens Check in. */
const openCheckIn = (search: string, patient: string): CaptureAction[] => [
  { click: 'Triage & check-in', role: 'button' },
  { click: 'Patient', role: 'combobox', exact: true },
  ...keys(search),
  { click: patient, role: 'option' },
  { click: 'Check in', role: 'button', exact: true },
];

const guide: TrainingGuide = {
  slug: 'patients',
  tagline: 'One search to find a patient, one screen to check in.',
  summary:
    'Reception registers each patient once and finds them again in seconds by name, phone, national ID or MRN. One check-in screen covers every reason a patient comes in, from seeing a doctor to lab tests, procedures, antenatal care, birth and immunization, and shows the fees before the patient agrees. The patient record keeps contact details, next of kin, insurance, treatments and triage history in one place.',
  highlights: [
    'Search by name, phone, national ID or MRN from one box.',
    'One check-in screen for every kind of visit.',
    'Fees shown before the patient agrees, with free services marked Free.',
    'Emergencies flagged in every queue from the moment they arrive.',
    'One open visit per patient, so nobody is checked in twice.',
  ],
  lessons: [
    {
      slug: 'find-a-patient',
      title: 'Find a patient',
      goal: 'Find any registered patient quickly and open their record.',
      roles: [SUPER_ADMIN, ADMIN, DOCTOR, NURSE, RECEPTIONIST, PHARMACIST, ACCOUNTANT],
      minutes: 2,
      video: true,
      captureAs: 'reception',
      captureStart: '/patients',
      steps: [
        {
          title: 'Open Patients',
          detail:
            'Click **Patients** in the side bar. Reception and clinical staff start on the **All patients** tab. The newest patients are at the top, with their phone, insurance or "Self-pay", type and the date they registered.',
          shot: true,
          highlight: 'All patients',
        },
        {
          title: 'Type in the search box',
          detail:
            'Click **Search name, MRN, phone, email or national ID** and type part of the name, for example "nakato". The list updates as you type. Two words narrow it down, for example "sarah nak".',
          shot: true,
          highlight: 'Sarah Nakato',
          capture: [{ fill: 'Nakato', placeholder: 'Search name, MRN, phone, email or national ID' }],
        },
        {
          title: 'Search phone numbers without the 0',
          detail:
            'Phone numbers are saved with +256 in front. Type the number without its first 0, for example 772418305 rather than 0772418305.',
        },
        {
          title: 'Narrow the list with filters',
          detail:
            'Use **All types** to show only **Inpatient** or **Outpatient** patients, and **Date range** to show patients registered between two dates. **Reset** clears every filter.',
        },
        {
          title: 'Check it is the right person',
          detail:
            'Similar names are common. Before you open a record, compare the date of birth and phone number with what the patient tells you.',
        },
        {
          title: 'Open the record',
          detail:
            "Click the patient's name, or the eye icon under **Actions**. Their record opens on the **Overview** tab.",
          shot: true,
          highlight: 'Overview',
          capture: [{ click: 'Sarah Nakato' }],
        },
      ],
      tips: [
        'Always search before you register a new patient. It prevents duplicate records.',
        'To fix a detail without opening the record, click the pencil icon (**Edit patient**) on the row.',
      ],
    },
    {
      slug: 'register-a-patient',
      title: 'Register a new patient',
      goal: 'Create a complete record for a new patient, ready for check-in.',
      roles: [SUPER_ADMIN, ADMIN, DOCTOR, NURSE, RECEPTIONIST],
      minutes: 4,
      video: true,
      captureAs: 'reception',
      captureStart: '/patients',
      steps: [
        {
          title: 'Search first',
          detail:
            'Search the name and phone number first, as in "Find a patient". Register only when you are sure the patient is new.',
        },
        {
          title: 'Click New patient',
          detail: 'Click **New patient** at the top right. The **Register patient** drawer opens on the right.',
          shot: true,
          highlight: 'New patient',
        },
        {
          title: 'Fill in the personal information',
          detail:
            'Type the **First name** and **Last name**; **Middle name** is optional. Enter the **Date of birth**. Set **Gender**: it starts as Other, so always change it. **Patient type** is usually Outpatient. Add the **National ID** if the patient has one.',
          shot: true,
          highlight: 'Date of birth',
          capture: [
            { click: 'New patient', role: 'button' },
            { fill: 'Agnes', label: 'First name' },
            { fill: 'Nalubega', label: 'Last name' },
            { fill: '1994-03-18', label: 'Date of birth' },
            { choose: 'Female', label: 'Gender' },
          ],
        },
        {
          title: 'Add the phone number and address',
          detail:
            'The **Phone** box already starts with +256. Type the number without its first 0, for example 772 418 305. **Email** is optional. Fill in the **Address** (street, building or area) and the **City**.',
          shot: true,
          highlight: 'Address',
          capture: [
            { fill: '', label: 'Email' },
            { press: 'Shift+Tab' },
            { press: 'End' },
            ...keys('772418305'),
            { fill: 'Plot 12, Kira Road', label: 'Address' },
            { fill: 'Kampala', label: 'City' },
          ],
        },
        {
          title: 'Add the next of kin',
          detail:
            'Under **Next of kin**, fill in the **Full name**, the **Relationship** (for example Mother or Brother) and the **Phone**. All three are required.',
          capture: [
            { fill: 'Robert Ssali', label: 'Full name' },
            { fill: 'Brother', label: 'Relationship' },
            { press: 'Tab' },
            { press: 'Tab' },
            { press: 'End' },
            ...keys('701552914'),
          ],
        },
        {
          title: 'Add insurance if the patient has it',
          detail:
            'Pick the **Insurance provider** from the list and type the **Policy / member ID** from the card. Leave both empty for a patient who pays for themselves.',
        },
        {
          title: 'Click Register patient',
          detail:
            'Click **Register patient** at the bottom. A missing field turns red with a message such as "Next of kin phone is required". Fix it and click again.',
          shot: true,
          highlight: 'Register patient',
        },
        {
          title: 'Check the patient in straight away',
          detail:
            'Reception and nurses see "Patient registered — confirm check-in", and the **Check in** screen opens for the new patient. Carry on as in "Check a patient in", or close it if the patient is not being seen today.',
          shot: true,
          highlight: 'Confirm and check in',
          capture: [{ click: 'Register patient', role: 'button' }, { waitFor: 'What did the patient come for?' }],
        },
      ],
      tips: [
        "Patient knows only their age? Follow your hospital's rule for an estimated date of birth; the box cannot be left empty.",
        'For a phone number from another country, click the flag in the **Phone** box and pick the country first.',
      ],
    },
    {
      slug: 'check-in',
      title: 'Check a patient in',
      goal: 'Check in a registered patient to see a doctor, with the right fees and triage.',
      roles: [SUPER_ADMIN, ADMIN, NURSE, RECEPTIONIST],
      minutes: 4,
      video: true,
      captureAs: 'reception',
      captureStart: '/patients',
      steps: [
        {
          title: 'Open Triage & check-in',
          detail:
            'In **Patients**, click the **Triage & check-in** tab. From the Dashboard, **Check in a patient** opens the same page.',
          shot: true,
          highlight: 'Check in a registered patient',
          capture: [{ click: 'Triage & check-in', role: 'button' }],
        },
        {
          title: 'Find the patient',
          detail:
            'In **Check in a registered patient**, click the **Patient** box and type at least two letters of the name, or the MRN, phone or national ID. Pick the right person; each choice shows the name and MRN.',
          shot: true,
          highlight: 'Sarah Nakato',
          capture: [
            { click: 'Patient', role: 'combobox', exact: true },
            ...keys('Nakato'),
            { click: 'Sarah Nakato', role: 'option' },
          ],
        },
        {
          title: 'Click Check in',
          detail:
            "Click **Check in**. The **Check in** screen opens with the patient's name at the top. If a red message says the patient already has an open visit, stop and click **Open the current visit** instead.",
          shot: true,
          highlight: 'What did the patient come for?',
          capture: [{ click: 'Check in', role: 'button', exact: true }],
        },
        {
          title: 'Choose what the patient came for',
          detail:
            'Under **What did the patient come for?**, **See a doctor** is already chosen. Click a reason to add or remove it; chosen reasons turn green. More than one can apply, for example **See a doctor** and **Lab tests**.',
        },
        {
          title: 'Keep Triage first ticked',
          detail:
            '**Triage first** is ticked for every patient, so a nurse checks vital signs before the next stage. Untick it only for visits that need no vitals, such as an immunization or lab tests only.',
        },
        {
          title: 'Set the visit type',
          detail:
            'Under **Visit type**, keep **Walk-in** or choose **Appointment** or **Emergency**. For an emergency, also pick the **Emergency triage colour**: Red — immediate, Yellow — urgent or Green — can wait. The patient gets an emergency number and goes to the top of every queue.',
        },
        {
          title: 'Let the system choose the doctor',
          detail:
            'Leave **Specific doctor (only if the patient asked for one)** on **Any available doctor**. Pick a name only when the patient asks for that doctor; each name shows how many patients are waiting for them. Doctors on leave or out of office are not listed, and a busy doctor is marked, for example "(busy until 14:00)", so the patient can choose to wait. The doctor you pick is told straight away.',
        },
        {
          title: 'Go through the fees with the patient',
          detail:
            'The table shows what is billed now and the **Total**. Free services show **Free**. **Not set** means a price is missing in Services, so tell an administrator. For an insured patient, choose how the cover was **Confirmed by**, type the **Reference / approval number** and click **Mark insurance verified**.',
          shot: true,
          highlight: 'Total',
        },
        {
          title: 'Confirm and check in',
          detail:
            'Once the patient agrees to the charges, tick **Patient consent confirmed** and click **Confirm and check in**. You see "Checked in" and the patient joins the triage **Waiting queue**.',
          shot: true,
          highlight: 'Sarah Nakato',
          capture: [
            { click: 'Patient consent confirmed', role: 'checkbox' },
            { click: 'Confirm and check in', role: 'button' },
            { waitFor: 'Checked in' },
          ],
        },
      ],
      tips: [
        '**Confirm and check in** stays grey until **Patient consent confirmed** is ticked.',
        'For an emergency, choose **Emergency** and check in quickly. Complete missing details later with **Edit patient**.',
      ],
    },
    {
      slug: 'tests-procedures-maternity',
      title: 'Check in for tests, procedures or maternity',
      goal: 'Check in patients who came for lab tests, a procedure or imaging, antenatal care, a birth or immunization.',
      roles: [SUPER_ADMIN, ADMIN, NURSE, RECEPTIONIST],
      minutes: 4,
      captureAs: 'reception',
      captureStart: '/patients',
      steps: [
        {
          title: 'Open Check in for the patient',
          detail: 'Find the patient under **Triage & check-in** and click **Check in**, as in "Check a patient in".',
          capture: openCheckIn('Ssempala', 'Joseph Ssempala'),
        },
        {
          title: 'Lab tests only? Change the reasons',
          detail:
            'Click **Lab tests**. If the patient is not seeing a doctor, click **See a doctor** to turn it off. The patient then goes to the lab instead of a doctor.',
          shot: true,
          highlight: 'Lab tests',
          capture: [
            { click: 'Lab tests', role: 'button' },
            { click: 'See a doctor', role: 'button' },
          ],
        },
        {
          title: 'Pick the tests',
          detail:
            'Search in **Search code, abbreviation or name**, for example "malaria", and click each test. Chosen tests turn green and appear under **Billed now** with their prices.',
          shot: true,
          highlight: 'Billed now',
          capture: [
            { fill: 'malaria', placeholder: 'Search code, abbreviation or name' },
            { click: 'Malaria', role: 'button', nth: 0 },
          ],
        },
        {
          title: 'Untick Triage first if no vitals needed',
          detail:
            'For lab tests only, or an immunization, untick **Triage first** so the patient goes straight to the service. Keep it ticked if the patient looks unwell.',
          shot: true,
          highlight: 'Triage first',
          capture: [{ click: 'Triage first', role: 'checkbox' }],
        },
        {
          title: 'Procedure or imaging: pick from the catalogue',
          detail:
            'Click **Procedure or imaging**, then search the box under it, for example "dressing" or "chest x-ray", and pick the item. Each one is billed at its price. A patient who came only for a procedure is not sent to a doctor.',
          shot: true,
          highlight: 'Procedure or imaging',
          capture: [{ click: 'Procedure or imaging', role: 'button' }],
        },
        {
          title: 'Mother and child: choose one service',
          detail:
            'Choose **Antenatal visit**, **Giving birth**, **Postnatal visit** or **Immunization**. Only one of these can be chosen; picking another replaces it. Antenatal visits and routine immunization show **Free**. Giving birth carries a fee.',
        },
        {
          title: 'Check the fees and confirm',
          detail:
            'Go through the table and **Total** with the patient, tick **Patient consent confirmed** and click **Confirm and check in**. "Choose the lab tests" or "Choose the procedure or imaging" means a reason has nothing picked yet.',
          shot: true,
          highlight: 'Total',
        },
      ],
      tips: [
        'Tests and procedures picked here are ordered and billed when you confirm. Nobody needs to order them again.',
        'If one of them cannot be ordered, a message says so after check-in. Order it again from the lab or orders page.',
      ],
    },
    {
      slug: 'patient-record',
      title: 'Use the patient record',
      goal: "Read and update a patient's details and look back at their treatments and triage.",
      roles: [SUPER_ADMIN, ADMIN, DOCTOR, NURSE, RECEPTIONIST, PHARMACIST, ACCOUNTANT],
      minutes: 3,
      captureAs: 'doctor',
      captureStart: '/patients',
      steps: [
        {
          title: "Open the patient's record",
          detail:
            'Search the patient and click their name. The banner at the top shows the name, Outpatient or Inpatient, blood group, MRN, phone and national ID. It stays in place while you change tabs.',
          shot: true,
          highlight: 'Esther Achieng',
          capture: [
            { fill: 'Achieng', placeholder: 'Search name, MRN, phone, email or national ID' },
            { click: 'Esther Achieng' },
          ],
        },
        {
          title: 'Read the Overview',
          detail:
            'The **Overview** tab shows personal details, contact information, the emergency contact and the insurance policy. "No insurance on file. Patient is self-pay." means no insurer is recorded.',
          shot: true,
          highlight: 'Edit patient',
        },
        {
          title: 'Update details with Edit patient',
          detail:
            'Click **Edit patient**, correct the details and click **Save changes**. You see "Patient updated". Check the phone number and next of kin at every visit.',
        },
        {
          title: 'Look back at treatments',
          detail:
            'Click **Treatments** to see each consultation with its complaint, department, date and status. **Treatments** and **Triage** show only for doctors, nurses and administrators.',
          shot: true,
          highlight: 'Treatments',
          capture: [{ click: 'Treatments', role: 'link' }],
        },
        {
          title: 'Check the triage history',
          detail: 'Click **Triage** to see earlier triage records: the complaint, date, acuity level and status.',
          shot: true,
          highlight: 'Triage',
          capture: [{ click: 'Triage', role: 'link', exact: true }],
        },
        {
          title: 'Look back at visits',
          detail:
            'Click **Visits** to see every visit, newest first: the date, what the patient came for, the status, the doctor and the departments visited, such as Triage → Consultation → Billing. Click a visit to open its care pathway: each stage with when it started and finished, how long the patient waited and who handled it.',
          shot: true,
          highlight: 'Departments visited',
          capture: [{ click: 'Visits', role: 'link', exact: true }, { waitFor: 'Departments visited' }],
        },
        {
          title: 'See appointments',
          detail: 'Click **Appointments** to see only the visits that were checked in as appointments.',
        },
        {
          title: 'Go back to the list',
          detail: 'Click **Patients** at the top of the banner to return to the patient list.',
        },
      ],
      tips: [
        'Pharmacists and accountants can read patient records. Reception, nurses, doctors and administrators can also edit them.',
      ],
    },
    {
      slug: 'archive-a-patient',
      title: 'Archive a duplicate record',
      goal: 'Take a duplicate or mistaken record off the patient list without losing clinical history.',
      roles: [SUPER_ADMIN, ADMIN],
      minutes: 2,
      captureAs: 'admin',
      captureStart: '/patients',
      steps: [
        {
          title: 'Be sure before you archive',
          detail:
            'Archive only duplicates or records created by mistake. Compare the name, date of birth and phone number with the record you are keeping. There is no button to bring an archived record back.',
        },
        {
          title: 'Find the record',
          detail: 'Search the patient in **Patients**. Only administrators see the bin icon under **Actions**.',
          shot: true,
          highlight: 'Joseph Ssempala',
          capture: [{ fill: 'Ssempala', placeholder: 'Search name, MRN, phone, email or national ID' }],
        },
        {
          title: 'Click the bin icon',
          detail:
            'Click the bin icon (**Archive patient**) at the end of the row. A question opens with the patient\'s name and the note "Their clinical records are kept."',
          shot: true,
          highlight: 'Their clinical records are kept',
          capture: [{ click: 'Archive patient', role: 'button' }],
        },
        {
          title: 'Confirm with Archive patient',
          detail:
            'Click the red **Archive patient** button. You see "Patient archived" and the record leaves the list. Their clinical records are kept.',
        },
        {
          title: 'Changed your mind? Click Cancel',
          detail: 'Click **Cancel** and nothing changes.',
          capture: [{ click: 'Cancel', role: 'button', exact: true }],
        },
      ],
      tips: [
        'Before archiving a duplicate, make sure the record you keep has the latest phone number and next of kin.',
      ],
    },
  ],
  faqs: [
    {
      question: "The patient is registered but I can't find them.",
      answer:
        'Click **Reset** to clear the filters, then search with fewer letters, such as part of the surname. For phone numbers, leave out the first 0: type 772… rather than 0772….',
    },
    {
      question: 'Check in says the patient already has an open visit.',
      answer:
        'A patient can have only one open visit. Click **Open the current visit** in the red message to see where they are, and ask the team at that stage to add the tests or services there. A patient still in the ward must be discharged first.',
    },
    {
      question: 'A price shows "Not set" at check-in.',
      answer:
        'That service has no price in **Services** yet, so it is not counted in the total. Ask an administrator to add the price.',
    },
    {
      question: 'When should I untick Triage first?',
      answer:
        'Only when the patient does not need vital signs checked, such as an immunization or a lab-only visit. Emergencies always go through triage.',
    },
    {
      question: 'The patient asks for a particular doctor.',
      answer:
        'At check-in, pick that doctor under **Specific doctor (only if the patient asked for one)**. The doctor is told straight away. If that doctor cannot take patients, another doctor is given the patient and you are told.',
    },
    {
      question: 'Who can archive a patient?',
      answer:
        'Only administrators. Archiving takes a duplicate or mistaken record off the list; the clinical records are kept.',
    },
  ],
};

export default guide;
