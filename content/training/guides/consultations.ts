import { UserRoleEnum } from '@/enum/user.enum';
import type { CaptureAction, TrainingGuide } from '../types';

const { DOCTOR, NURSE } = UserRoleEnum;

/** Lessons after the first continue the consultation it started: the newest one still in progress. */
const openLatestConsultation: CaptureAction[] = [
  { click: 'All consultations', role: 'button' },
  { click: 'Continue consultation', role: 'button', nth: 0 },
  { waitFor: 'Consultation checklist' },
];

const guide: TrainingGuide = {
  slug: 'consultations',
  tagline: 'Document, order, prescribe and sign each visit on one screen.',
  summary:
    'Consultations gives every doctor a personal waiting list and a single encounter screen for notes, ICD-10 diagnoses, lab tests, imaging, prescriptions and charges. Orders reach the lab, imaging and pharmacy queues the moment you place them and are billed automatically, so patients move on without paper slips. Notes save as you type, and a signed encounter is locked, with later notes kept as dated addenda.',
  highlights: [
    'Your own waiting list: start the next patient in one click, with the latest triage on screen.',
    'ICD-10 diagnosis search by code or condition, with a clear primary diagnosis.',
    'Lab tests, imaging, procedures and medicines go straight to their departments and onto the bill.',
    'Notes save themselves, and an allergy check runs before a prescription reaches the pharmacy.',
    'Signed encounters are locked; later notes are added as dated addenda.',
  ],
  lessons: [
    {
      slug: 'start-from-waiting-list',
      title: 'Start a consultation from your waiting list',
      goal: "Open the next patient's encounter in one click, with their triage and history beside it.",
      roles: [DOCTOR],
      minutes: 3,
      video: true,
      captureAs: 'doctor',
      captureStart: '/consultations',
      steps: [
        {
          title: 'Open your waiting list',
          detail:
            'Click **Consultations** in the side bar. The page opens on the **Waiting** tab, which lists only your patients: those assigned to you, plus anyone no doctor was free to take. Most patients appear once their triage is saved; a patient who asked for you by name is listed from check-in. The tab shows how many are waiting, for example **Waiting (2)**.',
          shot: true,
          highlight: 'Waiting',
          capture: [{ waitFor: 'Sequence' }],
        },
        {
          title: 'Check who is next',
          detail:
            'Patients are listed by priority, then by arrival, so emergencies are always at the top. Each row shows the MRN, a red or yellow triage tag for urgent patients, the queue number under **Sequence**, the **Status** and the minutes waited. The list refreshes by itself every 15 seconds.',
        },
        {
          title: 'Click Start for the top patient',
          detail:
            'Click **Start** in the first row. The patient is called, the visit stage starts and a new encounter opens. You will see **Opening encounter…** and then **Encounter started**. For a patient who is not on your list, **New consultation** works too: under the patient it says which visit the consultation will join, or that a walk-in visit will be opened and the consultation fee billed.',
          shot: true,
          highlight: 'Start',
        },
        {
          title: 'Check the encounter has opened',
          detail:
            "The encounter page shows the patient's name at the top with the status **In Progress**, and the tabs **Encounter**, **Lab orders**, **Imaging & procedures**, **Prescriptions** and **Services & charges**. On the right you see the phone number, any allergies in red, the **Latest triage** with vital signs, and earlier consultations, lab results and prescriptions. The chief complaint is copied from triage, so you do not type it twice.",
          shot: true,
          highlight: 'Latest triage',
          capture: [{ click: 'Start', role: 'button', exact: true }, { waitFor: 'Consultation checklist' }],
        },
        {
          title: 'Use the checklist on the right',
          detail:
            'Below the patient details, **Consultation checklist** tracks your progress. **Encounter** reads **Pending** until you record an assessment or diagnosis, then **Drafted**. **Lab orders**, **Results ready** and **Prescriptions** count what has been done. Look at it before you sign.',
        },
        {
          title: 'Skip a patient who has left',
          detail:
            'If a called patient has gone, go back to **Waiting**, click **Skip** in their row and confirm with **Skip patient**. They leave the waiting list without a consultation; if their visit has another stage, such as the lab, they are called there next. Do not skip someone who is only slow to come in.',
        },
      ],
      tips: [
        'Work from the top of the list: emergency and urgent patients are placed there for you.',
        'Going on leave? Set your status in the top bar first: patients waiting for you are shared out to other doctors straight away.',
        'Nurses see the same list with **Call** instead of **Start**: click it to call the patient in for the doctor. Only doctors start consultations.',
        'A patient appears here once triage is done, even if they asked for you by name at check-in. You are told about them straight away in the bell.',
      ],
    },
    {
      slug: 'document-encounter',
      title: 'Write the encounter and code the diagnosis',
      goal: 'Record the complaint, history, examination and plan, and add ICD-10 diagnoses, with every change saved for you.',
      roles: [DOCTOR],
      minutes: 5,
      video: true,
      captureAs: 'doctor',
      captureStart: '/consultations',
      steps: [
        {
          title: 'Open the consultation',
          detail:
            "On **Consultations**, click **All consultations**. Click **Continue** in the patient's row, or click the row itself. To find someone quickly, type a name in **Search patient / diagnosis / complaint**. Consultations you are still working on show **In Progress**.",
          shot: true,
          highlight: 'Continue',
          capture: [{ click: 'All consultations', role: 'button' }, { waitFor: 'Chief complaint' }],
        },
        {
          title: 'Check the chief complaint',
          detail:
            'At the top of the **Encounter** tab, read **Chief complaint**. It is copied from triage; correct it if needed. If it says **To be documented**, nothing was recorded at triage, so type it now: you cannot sign without it.',
          shot: true,
          highlight: 'Chief complaint',
          capture: [
            { click: 'Continue consultation', role: 'button', nth: 0 },
            { waitFor: 'Consultation checklist' },
            { fill: 'Fever and cough for 5 days', label: 'Chief complaint' },
          ],
        },
        {
          title: 'Write the history',
          detail:
            'Type the story of the illness in **History of present illness**: when it started, how it has changed and any treatment already taken. Keep it short, because colleagues read this first.',
          capture: [
            {
              fill: 'Fever and dry cough for 5 days, worse at night. No vomiting. Took paracetamol at home.',
              label: 'History of present illness',
            },
          ],
        },
        {
          title: 'Record examination and assessment',
          detail:
            'Use **Examination & assessment** for what you found and what you think is going on, in one field: for example the temperature, breathing rate, chest findings and your impression.',
          capture: [
            {
              fill: 'Temp 38.6 °C, RR 24, crackles at the right base. Likely pneumonia; malaria not excluded.',
              label: 'Examination & assessment',
            },
          ],
        },
        {
          title: 'Search and add the ICD-10 code',
          detail:
            'Click **Diagnoses (ICD-10)** and type at least two characters: a code such as **J18.9** or a word such as **pneumonia**. Pick the right line from the list. It appears as a chip under the box, and the first one you add becomes the primary diagnosis and is highlighted.',
          shot: true,
          highlight: 'Diagnoses (ICD-10)',
          capture: [
            { fill: 'J18.9', label: 'Diagnoses (ICD-10)' },
            { click: 'J18.9', role: 'option' },
          ],
        },
        {
          title: 'Add other diagnoses and notes',
          detail:
            'Add more diagnoses the same way, up to 20. To make another one primary, click the star on its chip; to remove one, click the **×** on its chip. Use **Diagnosis notes** for what the code does not say, such as “clinical, tests pending”.',
          capture: [{ fill: 'Clinical diagnosis, chest X-ray and malaria test pending', label: 'Diagnosis notes' }],
        },
        {
          title: 'Write the plan',
          detail:
            "Type the management plan in **Plan**: tests, treatment, advice and when to come back. Use **Notes** for anything else the team should know. The plan also shows on the patient's visit page, so nurses and reception can read it.",
          capture: [
            {
              fill: 'Chest X-ray, malaria RDT and full blood count. Start amoxicillin; review with results.',
              label: 'Plan',
            },
          ],
        },
        {
          title: 'Check that it saved',
          detail:
            'There is no need to save by hand. About two seconds after you stop typing, the status beside **Save** goes from **Unsaved changes** to **Saving…** and then **Saved at** with the time. Click **Save** before you leave the page to be sure. If it says **Not saved**, read the reason, fix it and click **Save** again.',
          shot: true,
          highlight: 'Saved at',
          capture: [{ pause: 2500 }, { waitFor: 'Saved at' }],
        },
      ],
      tips: [
        'Type a code if you know it (**B54**, **J18.9**) or a word if you do not; the closest matches are listed first.',
        'Codes marked **not in catalogue** came from older records. Pick a catalogue code instead, because changing the list drops them.',
        'If you try to close the page with unsaved changes, your browser warns you first.',
      ],
    },
    {
      slug: 'order-tests-and-imaging',
      title: 'Order lab tests, imaging and procedures',
      goal: 'Send lab tests, X-rays, scans and procedures to the right department, billed automatically.',
      roles: [DOCTOR],
      minutes: 4,
      video: true,
      captureAs: 'doctor',
      captureStart: '/consultations',
      steps: [
        {
          title: 'Open the Lab orders tab',
          detail:
            'In the consultation, click the **Lab orders** tab. Once you have ordered, the tab shows a count, for example **Lab (1)**, and later **Lab · 2 ready** when verified results come back.',
          shot: true,
          highlight: 'Order new tests',
          capture: [...openLatestConsultation, { click: 'Lab orders', role: 'button' }],
        },
        {
          title: 'Pick the tests',
          detail:
            'Under **Order new tests**, type a code, abbreviation or name in **Search code, abbreviation or name**, for example **malaria** or **FBC**. Click each test you want. Picked tests are highlighted and stay picked while you search for the next one. Each test shows its price.',
          shot: true,
          highlight: 'Order 2 tests',
          capture: [
            { fill: 'malaria', placeholder: 'Search code, abbreviation or name' },
            { click: 'Malaria rapid diagnostic test', role: 'button' },
            { fill: 'FBC', placeholder: 'Search code, abbreviation or name' },
            { click: 'Complete blood count', role: 'button' },
          ],
        },
        {
          title: 'Set the priority and notes',
          detail:
            'Leave **Priority** on **Routine**, or choose **Urgent** or **Stat** when you need the result now. Add **Clinical notes** the lab should know. **Total** shows what the tests will add to the bill.',
          capture: [{ fill: 'Fever 5 days with cough. Rule out malaria.', label: 'Clinical notes' }],
        },
        {
          title: 'Send the order to the lab',
          detail:
            "Click **Order 2 tests** (the button counts your tests). You will see **Order sent to laboratory**. The order appears under **Orders in progress** with each test's status, the patient joins the lab's waiting list, and each test is added to the bill.",
          shot: true,
          highlight: 'Orders in progress',
          capture: [{ click: 'Order 2 tests', role: 'button' }, { waitFor: 'Order sent to laboratory' }],
        },
        {
          title: 'Open Imaging & procedures',
          detail:
            'Click the **Imaging & procedures** tab. Under **New order**, choose the **Type**: **Radiology** for X-ray, ultrasound, ECG and scans, or **Surgery and procedures** for things like a wound dressing or suturing.',
          capture: [{ click: 'Imaging & procedures', role: 'button' }, { waitFor: 'New order' }],
        },
        {
          title: 'Choose the test or procedure',
          detail:
            'Click **Test or procedure (bills automatically)** and pick from the list, or type to search, for example **chest**. Each line shows its price. If the patient must prepare, it is shown under the box, for example “Remove metal and jewellery from the chest area.” Tell the patient.',
          shot: true,
          highlight: 'Test or procedure (bills automatically)',
          capture: [
            { fill: 'chest', label: 'Test or procedure (bills automatically)' },
            { click: 'X-ray, chest', role: 'option' },
          ],
        },
        {
          title: 'Add the reason and place it',
          detail:
            'Choose **Routine**, **Urgent** or **Emergency** under **Priority**, and type the **Reason for the order** so the radiographer knows what you are looking for. Click **Place order**. You will see, for example, **X-ray, chest ordered**, and the order is listed above with the status **Requested**. If something is missing, a red message says what.',
          shot: true,
          highlight: 'Requested',
          capture: [
            {
              fill: 'Cough and fever for 5 days, crackles at the right base. Rule out pneumonia.',
              label: 'Reason for the order',
            },
            { click: 'Place order', role: 'button' },
            { waitFor: 'X-ray, chest ordered' },
          ],
        },
        {
          title: 'Message the department if needed',
          detail:
            'For anything urgent the lab or imaging staff should know, click **Message Laboratory** at the top of the tab. The message reaches whoever is on duty and is linked to this visit.',
        },
      ],
      tips: [
        'Order everything before you sign: a signed consultation is locked and these tabs become read-only.',
        'Lab results come back only after the lab verifies them, with a notification. Imaging reports appear on **Imaging & procedures** once the order is completed.',
        'To cancel an imaging or procedure order, open it from **Imaging & procedures** in the side bar; an unpaid charge is removed.',
      ],
    },
    {
      slug: 'prescribe-medicines',
      title: 'Prescribe medicines',
      goal: 'Send a complete, allergy-checked prescription to the pharmacy queue.',
      roles: [DOCTOR],
      minutes: 4,
      video: true,
      captureAs: 'doctor',
      captureStart: '/consultations',
      steps: [
        {
          title: 'Open the Prescriptions tab',
          detail:
            'In the consultation, click **Prescriptions**. **Prescribed medication** lists what has been prescribed in this consultation and how much has been dispensed. If the patient has allergies, they show in red above **New prescription**: read them first.',
          shot: true,
          highlight: 'New prescription',
          capture: [...openLatestConsultation, { click: 'Prescriptions', role: 'button', exact: true }],
        },
        {
          title: 'Add a medicine line',
          detail:
            'Click **Add item**. A line appears with **Medication**, **Dosage**, **Frequency**, **Duration** and **Qty**.',
          capture: [{ click: 'Add item', role: 'button' }],
        },
        {
          title: 'Pick the medicine',
          detail:
            'Click **Medication** and type part of the name or the stock code, for example **amoxicillin**. Pick the exact strength and form, such as **Amoxicillin 500 mg Capsule**. Only active medicines from the pharmacy list are offered.',
          capture: [
            { fill: 'amoxicillin 500', label: 'Medication' },
            { click: 'Amoxicillin 500 mg Capsule', role: 'option' },
          ],
        },
        {
          title: 'Fill in dose, frequency and quantity',
          detail:
            'Type the **Dosage** (for example **500mg**), the **Frequency** (for example **TDS**) and the **Duration** (for example **5 days**). In **Qty**, put the total number of units the pharmacy should hand over: one capsule three times a day for five days is **15**. Dosage, frequency and quantity are required.',
          shot: true,
          highlight: 'Qty',
          capture: [
            { fill: '500mg', placeholder: '500mg' },
            { fill: 'TDS', placeholder: 'TDS' },
            { fill: '5 days', placeholder: '5 days' },
            { fill: '15', label: 'Qty' },
          ],
        },
        {
          title: 'Add any other medicines',
          detail:
            'Click **Add item** again for each extra medicine, for example **Paracetamol 500 mg Tablet**, 1 g TDS for 3 days, **Qty** 18. Remove a line you do not need with the bin icon at its end. Add **Notes** for the pharmacist if needed.',
        },
        {
          title: 'Click Prescribe',
          detail:
            'Click **Prescribe**. You will see **Prescription sent to pharmacy**. It is listed under **Prescribed medication** as **Pending**, the patient joins the pharmacy queue and each medicine is added to the bill. If a line is incomplete, a red message says what is missing.',
          shot: true,
          highlight: 'Prescribed medication',
          capture: [{ click: 'Prescribe', role: 'button', exact: true }, { waitFor: 'Prescription sent to pharmacy' }],
        },
        {
          title: 'Respond to an allergy warning',
          detail:
            'If a medicine matches a recorded allergy, an **Allergy warning** box names it. Click **Change prescription** to go back and choose another medicine. Click **Prescribe anyway** only when you have decided the benefit is worth the risk; the warning is then recorded on the prescription.',
        },
      ],
      tips: [
        'The allergy check compares medicine names only: an allergy written as “penicillin” does not flag amoxicillin. Always read the red allergy line yourself.',
        '**Qty** is the number of units to hand over (tablets, capsules, bottles), not the number of days.',
        'To stop a prescription before it is dispensed, cancel it on the **Pharmacy** page (see the Pharmacy guide).',
      ],
    },
    {
      slug: 'visit-charges',
      title: 'Check and add visit charges',
      goal: 'See everything billed for the visit and add a service the patient received.',
      roles: [DOCTOR],
      minutes: 3,
      captureAs: 'doctor',
      captureStart: '/consultations',
      steps: [
        {
          title: 'Open Services & charges',
          detail:
            'In the consultation, click **Services & charges**. **Visit charges** lists every line billed for this visit, such as the consultation fee, lab tests, imaging and medicines, with **Qty**, **Amount** and **Status**: **Pending**, **Paid** or **Waived**. **Outstanding** at the top is what the patient still owes.',
          shot: true,
          highlight: 'Outstanding',
          capture: [
            ...openLatestConsultation,
            { click: 'Services & charges', role: 'button' },
            { waitFor: 'Add a service' },
          ],
        },
        {
          title: 'Find the service',
          detail:
            'Under **Add a service**, click **Service** and type part of the name, for example **injection**. Each line shows its price, or **Free**. Do not add lab tests, imaging or medicines here: they are billed when you order them.',
          capture: [
            { fill: 'injection', label: 'Service' },
            { click: 'Injection administration', role: 'option' },
          ],
        },
        {
          title: 'Add it to the bill',
          detail:
            'Change **Quantity** if the service was given more than once, then click **Add service**. You will see **Service added**, and the line appears in the table as **Pending** until the patient pays.',
          shot: true,
          highlight: 'Visit charges',
          capture: [{ click: 'Add service', role: 'button' }, { waitFor: 'Service added' }],
        },
        {
          title: 'Enter a service that is not listed',
          detail:
            'If the service is not in the price list, click **Not in the price list? Enter it manually**. Type a **Description** and the **Unit price (UGX)**, set **Quantity** and click **Add service**. Ask an administrator to add it to **Services** so it is listed next time.',
        },
        {
          title: 'Remove a line added by mistake',
          detail:
            'Click the bin icon at the end of a **Pending** line. You will see **Charge removed**. Paid lines cannot be removed here.',
          capture: [{ click: 'Remove Injection administration', role: 'button' }, { waitFor: 'Charge removed' }],
        },
      ],
      tips: [
        'Charges can be added only while the consultation is open; after signing, this tab is read-only.',
        "A consultation started with **New consultation** joins the patient's open visit, or opens a walk-in visit if they have none, so it takes charges like any other.",
      ],
    },
    {
      slug: 'sign-and-route',
      title: 'Sign the encounter and send the patient on',
      goal: 'Lock a finished encounter, choose where the patient goes next, and add addenda afterwards.',
      roles: [DOCTOR],
      minutes: 4,
      video: true,
      captureAs: 'doctor',
      captureStart: '/consultations',
      steps: [
        {
          title: 'Click Sign encounter',
          detail:
            'When the notes and orders are done, click **Sign encounter** in the bar at the bottom of the screen. The **Sign encounter** panel opens with an **Encounter summary**: chief complaint, primary diagnosis, plan, lab orders and prescriptions. Check it.',
          shot: true,
          highlight: 'Encounter summary',
          capture: [
            ...openLatestConsultation,
            { click: 'Sign encounter', role: 'button' },
            { waitFor: 'Encounter summary' },
          ],
        },
        {
          title: 'Read any warnings',
          detail:
            'Coloured boxes point out gaps. **Chief complaint is missing** blocks signing until you fill it in on the **Encounter** tab. Others, such as **Plan is empty** or **lab result(s) ready — review before signing**, are reminders: fix them, or sign if you are sure.',
        },
        {
          title: 'Choose where the patient goes next',
          detail:
            'Under **Route patient (optional)**, click each place the patient should go next, in order, for example **Laboratory** then **Pharmacy**. A number on each choice shows the order. After the lab or radiology, the patient comes back to you for review before the pharmacy. Pick nothing, or **Send to billing**, when the patient only needs to pay. Routing does not order anything: tests and medicines are ordered from their tabs.',
          shot: true,
          highlight: 'Laboratory',
          capture: [{ click: 'Laboratory', role: 'button', exact: true }],
        },
        {
          title: 'Admit the patient if needed',
          detail:
            'To admit, tick **Admit patient to a ward** and fill in **Ward** (for example **Female medical**) and **Reason for admission**. Both are required. The patient becomes an inpatient and goes to the ward queue first, and the admission fee is billed when you sign.',
        },
        {
          title: 'Write a handoff note',
          detail:
            'In **Handoff notes**, type what the next person should know, for example “Tests first, then back to me with results.” It is shown at the top of the signed encounter.',
          capture: [
            {
              fill: 'Tests first, then back to me with results.',
              placeholder: 'Optional context for the next handler',
            },
          ],
        },
        {
          title: 'Tick the attestation',
          detail:
            'Read the statement and tick the box beside “I, (your name), attest that the information in this encounter is true and accurate…”. It cannot be ticked while a blocking warning remains, and you cannot sign until it is ticked.',
          shot: true,
          highlight: 'attest that the information in this encounter is true',
          capture: [{ click: 'attest that the information in this encounter is true', role: 'checkbox' }],
        },
        {
          title: 'Sign and check the result',
          detail:
            'Click the button at the bottom of the panel. Its label says what will happen: **Sign & send to billing**, **Sign & route (1)** or **Sign & admit**. A message confirms it, for example **Signed — routed to lab**. The encounter is now locked: the fields cannot be changed and the bottom bar disappears.',
          capture: [{ click: 'Sign & route', role: 'button' }, { waitFor: 'Signed — routed' }],
        },
        {
          title: 'Add an addendum later',
          detail:
            'To add something after signing, such as a result you have reviewed, open the consultation and scroll to **Addenda** under the encounter. Type in **New addendum** and click **Add**. You will see **Addendum added**. Each addendum shows the date, time and author; the signed notes never change.',
          shot: true,
          highlight: 'New addendum',
          capture: [
            { fill: 'Reviewed with the patient; advised to return if the fever persists.', label: 'New addendum' },
            { click: 'Add', role: 'button', exact: true },
            { waitFor: 'Addendum added' },
          ],
        },
      ],
      tips: [
        'Signing is final and sends the patient on, so sign when the notes and orders are complete.',
        '**Cancel consultation** in the bottom bar cancels this consultation instead of signing it. Add a reason if you like and confirm. Only the consultation is cancelled, not the visit, and a cancelled consultation cannot be edited or signed, so use it only for one opened by mistake.',
        'Only doctors can route or admit a patient.',
      ],
    },
    {
      slug: 'read-results',
      title: 'Read lab and imaging results',
      goal: 'Find verified lab results and imaging reports for a patient, and print them.',
      roles: [DOCTOR, NURSE],
      minutes: 3,
      captureAs: 'doctor',
      captureStart: '/consultations',
      steps: [
        {
          title: 'Watch for the results notification',
          detail:
            'When the lab verifies a result you ordered, a notification arrives in the bell at the top of the screen. A critical value arrives as a critical notification: act on it straight away.',
        },
        {
          title: 'Open the consultation',
          detail:
            "On **Consultations**, click **All consultations** and type the patient's name in **Search patient / diagnosis / complaint**. Click **Continue**, or **Open** for a signed consultation.",
          shot: true,
          highlight: 'Continue',
          capture: [
            { click: 'All consultations', role: 'button' },
            { fill: 'Mugisha', placeholder: 'Search patient / diagnosis / complaint' },
            { waitFor: 'Peter Mugisha' },
          ],
        },
        {
          title: 'Open the Lab tab',
          detail:
            'Click the **Lab** tab. Its label shows how many results are ready, for example **Lab · 2 ready**. **Results** lists each verified test with the time it was verified, and an **Abnormal** tag when a value is out of range. **Orders in progress** shows the tests the lab is still working on.',
          shot: true,
          highlight: 'Results',
          capture: [
            { click: 'Continue consultation', role: 'button', nth: 0 },
            { waitFor: 'Consultation checklist' },
            { click: 'Lab (', role: 'button' },
            { waitFor: 'Orders in progress' },
          ],
        },
        {
          title: 'Read the result',
          detail:
            "Click **View results**. The **Lab results** panel shows each value with its unit, the reference range for this patient's age and sex, and a flag: H or L for high or low, HH or LL for critical, and an asterisk for an unexpected answer. Lab notes and who verified the result are shown underneath.",
        },
        {
          title: 'Print a report',
          detail:
            'In the panel, click **Print order report** for this order, or **Print visit report** for every result on the visit. The report opens in a new tab, ready to print. **Print** next to a result in the list does the same.',
        },
        {
          title: 'Read imaging and procedure reports',
          detail:
            'Click **Imaging & procedures**. A completed order shows its **Report**: the findings, the **Impression** and a **Normal**, **Abnormal** or **Critical** tag. Click **Print** to print it.',
        },
        {
          title: 'Record what you decided',
          detail:
            'Results that arrive before you sign are listed as a reminder in the **Sign encounter** panel. If they arrive after signing, record your decision as an addendum.',
        },
      ],
      tips: [
        'Only verified results are shown to clinicians. A test still under **Orders in progress** has not been released by the lab.',
        'Nurses can read results here too; only the doctor can change the consultation.',
      ],
    },
  ],
  faqs: [
    {
      question: 'Why is a patient missing from my Waiting list?',
      answer:
        'Waiting shows only your patients: those assigned to you, plus anyone no doctor was free to take. Most patients appear once their triage is saved (a patient who asked for you by name is listed from check-in), and a patient you have started moves to All consultations. If a patient is assigned to a colleague, ask reception to move them with Change doctor on the visit page.',
    },
    {
      question: 'Do I need to press Save?',
      answer:
        'No. The encounter saves itself about two seconds after you stop typing, and the status beside Save changes to "Saved at" with the time. Press Save before you leave the page if you want to be sure. Unsaved notes are saved first when you sign.',
    },
    {
      question: "Why can't I sign the encounter?",
      answer:
        'A red warning, "Chief complaint is missing", blocks signing until you fill in the complaint on the Encounter tab. After that, tick the attestation box: the sign button cannot be clicked until you do. Amber warnings, such as an empty plan, are reminders only.',
    },
    {
      question: 'Can I change an encounter after signing it?',
      answer:
        'No, a signed encounter is a locked record. Open it and add an addendum at the bottom of the Encounter tab: type in New addendum and click Add. Each addendum keeps the date, time and author.',
    },
    {
      question: 'When do lab results show up?',
      answer:
        'Only after the laboratory verifies them. The Lab tab then reads, for example, "Lab · 1 ready", and you get a notification. A critical value comes as a critical notification, so act on it at once.',
    },
    {
      question: 'How are charges handled?',
      answer:
        'Everything is billed as it happens: the consultation fee, each lab test, imaging or procedure and each medicine. Services & charges shows the running total and what is outstanding. Cancelling an unpaid prescription, imaging or procedure order removes its charge.',
    },
  ],
};

export default guide;
