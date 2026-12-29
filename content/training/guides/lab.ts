import { UserRoleEnum } from '@/enum/user.enum';
import type { TrainingGuide } from '../types';

const { ADMIN, DOCTOR, LAB_TECH, NURSE } = UserRoleEnum;

const guide: TrainingGuide = {
  slug: 'lab',
  tagline: 'Structured results, automatic flags and verified release for every test.',
  summary:
    "The Laboratory module gives the bench one waiting list, a live status board and a result form built from each test's template. Values are checked against the reference range for the patient's age and sex as you type, and nothing reaches the doctor until the result is verified. Amendments keep a full trail, and monthly counts of abnormal and critical results export to a spreadsheet in one click.",
  highlights: [
    "Result forms built from each test's template, with the reference range beside every value.",
    "High, low and critical values flagged automatically for the patient's age and sex.",
    'Results reach doctors only after verification, and critical values trigger an urgent alert.',
    'Walk-in and referral orders created and billed at the lab counter.',
    'Every amendment keeps the old value, the new value, the reason and who changed it.',
  ],
  lessons: [
    {
      slug: 'bench-overview',
      title: 'See the bench: waiting list and status board',
      goal: 'Know who is waiting, which tests are on the bench and what still needs verifying.',
      roles: [LAB_TECH],
      minutes: 3,
      captureAs: 'lab',
      captureStart: '/lab',
      steps: [
        {
          title: 'Open the Lab page',
          detail:
            'Click **Lab** in the side bar. The numbers at the top show **Waiting**, **Open orders**, **Awaiting verification** and **Verified**. The page opens on the **Waiting** tab.',
          shot: true,
          highlight: 'Awaiting verification',
          capture: [{ waitFor: 'Awaiting verification' }],
        },
        {
          title: 'Read the waiting list',
          detail:
            "**Waiting** lists the patients sent to the laboratory, including walk-ins who came only for tests. **Orders** shows each patient's test codes, for example **CBC, MRDT**. A red or yellow tag marks an urgent patient.",
        },
        {
          title: 'Call and start the patient',
          detail:
            "Click **Call** when you are ready for the patient, then **Start** when you begin. **Enter results** opens the patient's order; if the patient has no order yet, the row shows **Order tests** instead.",
        },
        {
          title: 'Complete or skip the patient',
          detail:
            "When the patient's lab work is done, click **Complete** to send them to their next stage. The stage also closes by itself once every test on the visit is verified or cancelled. Click **Skip**, and confirm, only if the patient has left.",
        },
        {
          title: 'Open the status board',
          detail:
            'Click **Status board**. It lists every test rather than every patient, with who **Collected**, **Resulted** and **Verified** it and when. It opens on **On the bench**: tests that are pending, collected, in process or have a result ready.',
          shot: true,
          highlight: 'On the bench',
          capture: [{ click: 'Status board', role: 'button' }, { waitFor: 'On the bench' }],
        },
        {
          title: 'Filter the board',
          detail:
            'Click a status to see only those tests, for example **result ready** for results waiting for verification. Search by name, MRN or phone, or set **From** and **To**. Click **Open** on a row to open the whole order. The board refreshes every 30 seconds.',
        },
        {
          title: 'Check the order list',
          detail:
            'Click **Orders** to see orders rather than tests. It opens on **Open** orders; click **Completed**, **Cancelled** or **All** to change the list.',
        },
      ],
      tips: [
        'Keep an eye on **Awaiting verification**: those results are finished, but the doctor cannot see them yet.',
        'The waiting list refreshes every 15 seconds and the status board every 30 seconds, so there is no need to reload the page.',
      ],
    },
    {
      slug: 'enter-results',
      title: 'Enter results from the test template',
      goal: "Type a test's results into its template, with reference ranges and flags worked out for the patient.",
      roles: [LAB_TECH],
      minutes: 4,
      video: true,
      captureAs: 'lab',
      captureStart: '/lab',
      steps: [
        {
          title: "Open the patient's order",
          detail:
            "From **Waiting**, click **Enter results** in the patient's row. You can also search on **Status board** or **Orders** and click **Open**. The **Lab results** panel opens with the patient, MRN, priority and the doctor's notes at the top, and one card per test.",
          shot: true,
          highlight: 'Lab results',
          capture: [
            { click: 'Status board', role: 'button' },
            { fill: 'Mugisha', placeholder: 'Search name, MRN or phone' },
            { waitFor: 'Peter Mugisha' },
            { click: 'Open', role: 'button', exact: true, nth: 0 },
            { waitFor: 'Print order report' },
          ],
        },
        {
          title: 'Check the sample and the test',
          detail:
            'Each card shows the test code and name and its status, **Pending** at first. Check that the sample label matches the patient and the test, then click **Mark sample collected**. If you forget, saving the first result records the sample as collected by you at that time. **Cancel test** stops a test that will not be done.',
        },
        {
          title: 'Type the values',
          detail:
            "Fill in the template field by field. Under each number you see the reference range for this patient's sex and age, for example **Ref: 13 – 17**. Pick answers from the lists where there are fixed choices. Typed fields marked with a red star are required.",
          shot: true,
          highlight: 'Haemoglobin (HGB)',
          capture: [
            { fill: '6.8', label: 'White blood cells (WBC)' },
            { fill: '6.1', label: 'Haemoglobin (HGB)' },
            { fill: '210', label: 'Platelets (PLT)' },
          ],
        },
        {
          title: 'Add notes or a printout',
          detail:
            'Type anything the doctor should know in **Notes**, for example “sample slightly haemolysed”. To keep an analyser printout or a scanned slip with the result, click **Attach file** and choose a PDF, DOCX or JPEG file.',
        },
        {
          title: 'Click Save result',
          detail:
            'Click **Save result** on the card. If a required value is missing, a message names it and nothing is saved.',
          shot: true,
          highlight: 'Save result',
        },
        {
          title: 'Check the flags',
          detail:
            'You will see **Result saved**. The card now shows a table of value, unit, reference and **Flag**: H or L for high or low, HH or LL for a critical value. The status becomes **Result Ready**. Spotted a typing error? Click **Edit result before verifying**. A critical value should be verified and reported straight away (see the next lesson).',
          shot: true,
          highlight: 'Edit result before verifying',
          capture: [
            { click: 'Save result', role: 'button', within: 'CBC — Complete blood count' },
            { waitFor: 'Result saved' },
          ],
        },
        {
          title: 'Pass it on for verification',
          detail:
            'The result now counts under **Awaiting verification**. The doctor cannot see it until it is verified (see the next lesson).',
        },
      ],
      tips: [
        'Each test has its own card and its own **Save result** button, so save one test at a time.',
        'Never type a flag in the notes: flags are worked out from the reference ranges.',
      ],
    },
    {
      slug: 'verify-and-amend',
      title: 'Verify, release and amend results',
      goal: 'Check a saved result, release it to the doctor, act on critical values and correct a verified result.',
      roles: [LAB_TECH],
      minutes: 5,
      video: true,
      captureAs: 'lab',
      captureStart: '/lab',
      steps: [
        {
          title: 'Find results waiting for verification',
          detail: 'Click **Status board**, then **result ready**. Search for the patient if the list is long.',
          shot: true,
          highlight: 'result ready',
          capture: [
            { click: 'Status board', role: 'button' },
            { click: 'result ready', role: 'button' },
            { fill: 'Mugisha', placeholder: 'Search name, MRN or phone' },
            { waitFor: 'Peter Mugisha' },
          ],
        },
        {
          title: 'Open the order and check it',
          detail:
            'Click **Open** on the row and compare the result table with the analyser printout or slide. To correct a mistake, click **Edit result before verifying**, change it and click **Update result**.',
          capture: [{ click: 'Open', role: 'button', exact: true, nth: 0 }, { waitFor: 'Verify & release' }],
        },
        {
          title: 'Click Verify & release',
          detail: 'When the result is right, click **Verify & release** on the card.',
          shot: true,
          highlight: 'Verify & release',
        },
        {
          title: 'Check it was released',
          detail:
            'You will see **Result verified and released**. The card shows **Verified** with your name and the time, and the doctor is notified. The order completes once every test on it is verified or cancelled.',
          shot: true,
          highlight: 'Amend result',
          capture: [{ click: 'Verify & release', role: 'button' }, { waitFor: 'Result verified and released' }],
        },
        {
          title: 'Act on critical values at once',
          detail:
            'A value flagged HH or LL is critical. Verify it straight away: the ordering doctor gets an urgent **Critical result** notification. Then phone or message the doctor as well; do not rely on the notification alone.',
        },
        {
          title: 'Open the amendment form',
          detail:
            'If a verified result turns out to be wrong, open the order and click **Amend result** on the card. The form opens with the current values.',
          capture: [{ click: 'Amend result', role: 'button' }, { waitFor: 'Reason for amendment' }],
        },
        {
          title: 'Correct the value and give a reason',
          detail:
            'Change the wrong value and type the **Reason for amendment**, at least five characters, for example “Digits swapped: analyser printout shows 8.6”. Click **Save amendment**.',
          shot: true,
          highlight: 'Save amendment',
          capture: [
            { fill: '8.6', label: 'White blood cells (WBC)' },
            { fill: 'Digits swapped: analyser printout shows 8.6', label: 'Reason for amendment' },
          ],
        },
        {
          title: 'Check the amendment trail',
          detail:
            'You will see **Result amended**, and the doctor is told the result was corrected. Click **Amendments (1)** on the card to see when, by whom and why it changed, with the values before and after.',
          shot: true,
          highlight: 'Amendments',
          capture: [
            { click: 'Save amendment', role: 'button' },
            { waitFor: 'Result amended' },
            { click: 'Amendments' },
          ],
        },
      ],
      tips: [
        'Verify only what you have checked: verifying sends the result to the doctor at once.',
        'Before verification, correct with **Edit result before verifying**; after verification, use **Amend result**.',
        'Files attached to a verified result stay with it and cannot be removed.',
      ],
    },
    {
      slug: 'walk-in-order',
      title: 'Take a walk-in lab order',
      goal: 'Create and bill a lab order for a walk-in or referred patient at the counter.',
      roles: [LAB_TECH],
      minutes: 3,
      captureAs: 'lab',
      captureStart: '/lab',
      steps: [
        {
          title: 'Click New lab order',
          detail:
            'On the **Lab** page, click **New lab order** at the top right. For a patient already on your waiting list, click **Order tests** in their row instead; the patient is filled in for you.',
          capture: [{ click: 'New lab order', role: 'button' }, { waitFor: 'Referring clinician / facility' }],
        },
        {
          title: 'Find the patient',
          detail:
            'Click **Patient** and type at least two letters of the name, or the MRN, phone or national ID. Pick the patient from the list. A patient who is not registered must go to reception first.',
          shot: true,
          highlight: 'Patient',
          capture: [
            { fill: 'Waiswa', label: 'Patient' },
            { click: 'Brian Waiswa', role: 'option' },
          ],
        },
        {
          title: 'Pick the tests',
          detail:
            'Search by code, abbreviation or name, for example **RBS**, and click each test. **Total** shows what the patient will be charged.',
          shot: true,
          highlight: 'Total',
          capture: [
            { fill: 'RBS', placeholder: 'Search code, abbreviation or name' },
            { click: 'Random blood sugar', role: 'button' },
          ],
        },
        {
          title: 'Add priority and referral details',
          detail:
            'Choose the **Priority**: **Routine**, **Urgent** or **Stat**. For an outside request, type the **Referring clinician / facility**; leave it empty for a self-referral. Copy any **Clinical notes** from the request form.',
          shot: true,
          highlight: 'Referring clinician / facility',
          capture: [{ fill: 'Dr Kato, Hillside Clinic', placeholder: 'Self-referral if empty' }],
        },
        {
          title: 'Create the order',
          detail:
            'Click **Create order**. You will see **Lab order created and billed**, and the order opens so you can enter results. If the patient has an open visit, the order joins it; if not, a lab-only visit is opened and the patient appears on your waiting list.',
        },
        {
          title: 'Send the patient to pay',
          detail: "The tests are already on the patient's bill, so the cashier can take payment straight away.",
        },
      ],
      tips: [
        'Search for the patient by phone number when you are not sure how the name is spelt.',
        'Check the request form against the tests you picked before you click **Create order**.',
      ],
    },
    {
      slug: 'look-up-results',
      title: "Look up a patient's lab orders and results",
      goal: 'See what was ordered for a patient and read verified results from the Lab page.',
      roles: [DOCTOR, NURSE],
      minutes: 2,
      captureAs: 'nurse',
      captureStart: '/lab',
      steps: [
        {
          title: 'Open the Lab page',
          detail:
            'Click **Lab** in the side bar. Doctors and nurses see the list of lab orders, newest first, starting with **Open** orders.',
          shot: true,
          highlight: 'Open',
          capture: [{ waitFor: 'Ordered' }],
        },
        {
          title: 'Search for the patient',
          detail:
            'Type the name, MRN or phone in the search box. Click **All** to include completed orders, or set **From** and **To** to limit the dates.',
          shot: true,
          highlight: 'All',
          capture: [
            { click: 'All', role: 'button', exact: true },
            { fill: 'Mugisha', placeholder: 'Search name, MRN or phone' },
            { waitFor: 'Peter Mugisha' },
          ],
        },
        {
          title: 'Read the order',
          detail:
            'Each row shows the **Tests** by code, the **Priority**, the **Status** (**Pending**, **In Progress**, **Completed** or **Cancelled**) and when it was **Ordered**.',
        },
        {
          title: 'Open the verified results',
          detail:
            'Click **Open** on the row. The **Lab results** panel shows only the tests the lab has verified, each with its flags and who verified it.',
        },
        {
          title: 'Print a report',
          detail:
            'Click **Print order report**, or **Print visit report** for every result on the visit. The report opens in a new tab, ready to print.',
        },
      ],
      tips: [
        'Tests not yet verified do not appear in the results panel; check their status in the list instead.',
        "Doctors also see results on the consultation's **Lab** tab, with a notification when they are ready.",
      ],
    },
    {
      slug: 'set-up-tests',
      title: 'Set up a test: template and reference ranges',
      goal: 'Add or change a catalogue test with its result template and reference ranges.',
      roles: [ADMIN],
      minutes: 6,
      captureAs: 'admin',
      captureStart: '/lab',
      steps: [
        {
          title: 'Open the Tests catalogue',
          detail:
            'On **Lab**, click **Tests catalogue** and search by code, abbreviation or name. Each row shows the **Sample**, the **Template** (number of fields, or **Single result**), the **Price** and whether the test is active.',
          shot: true,
          highlight: 'Tests catalogue',
          capture: [
            { click: 'Tests catalogue', role: 'button' },
            { fill: 'RBS', placeholder: 'Search code, abbreviation or name' },
            { waitFor: 'Random blood sugar' },
          ],
        },
        {
          title: 'Add or edit a test',
          detail:
            "Click **New test**, or **Edit** on the test's row. Fill in **Code**, **Abbreviation**, **Price (UGX)**, **Name**, **Category**, **Sample type**, **Unit** and **Turnaround (hrs)**. Code, name and price are required.",
          shot: true,
          highlight: 'Price (UGX)',
          capture: [{ click: 'Edit', role: 'button', exact: true }, { waitFor: 'Result template' }],
        },
        {
          title: 'Build the result template',
          detail:
            'Under **Result template**, click **Add field** for each value the bench will enter. Give it a short **Key** (for example **hb**), the **Label** staff will see and a **Type**: **Number**, **Text**, **Select** or **Boolean (yes/no)**. Add a **Unit** and a **Section** heading if useful, and tick **Required** for values that must be entered. With no fields, the test takes one free-text result.',
          shot: true,
          highlight: 'Add field',
        },
        {
          title: 'Set the reference ranges',
          detail:
            'For a number field, click **Add range**. Choose the **Sex** (**Any**, **Male** or **Female**), add **Age from** and **Age to (excl.)** if the range depends on age, then **Low** and **High**. Add **Critical low** and **Critical high** for values that need urgent action. The most specific range that fits the patient is used.',
          shot: true,
          highlight: 'Add range',
        },
        {
          title: 'Set the normal answers',
          detail:
            'For a **Select** field, type the **Options (comma-separated)**, for example “Positive, Negative”. Under **Normal answers (comma-separated; anything else is flagged)**, list the normal ones, for example “Negative”.',
        },
        {
          title: 'Save and make it orderable',
          detail:
            'Tick **Active (can be ordered)** and click **Create test** or **Save changes**. You will see **Test created** or **Test updated**. Use **Deactivate** on the row to stop new orders without deleting the test.',
        },
        {
          title: 'Set discounts in Services',
          detail:
            'The price here is the normal price. The **lowest price** a cashier may give is set in **Services**; leave it blank there to keep the price fixed.',
        },
      ],
      tips: [
        'Ask the lab lead to confirm every reference range against your own analyser before you use it.',
        "Only active tests appear in the doctor's list of tests.",
      ],
    },
    {
      slug: 'lab-reports',
      title: 'Run lab reports',
      goal: 'Count verified, abnormal and critical results by test, sex and age band, and export them.',
      roles: [LAB_TECH, ADMIN],
      minutes: 2,
      captureAs: 'lab',
      captureStart: '/lab',
      steps: [
        {
          title: 'Open Reports',
          detail:
            'On **Lab**, click **Reports**. The table counts verified results from the first day of this month, by **Test**, **Sex** and **Age band**, with **Total**, **Abnormal** and **Critical** columns.',
          shot: true,
          highlight: 'Reports',
          capture: [{ click: 'Reports', role: 'button', exact: true }, { waitFor: 'Age band' }],
        },
        {
          title: 'Choose the period',
          detail:
            'Change **From** and **To** to the days you need, for example the whole of last month for a monthly return.',
        },
        {
          title: 'Narrow the report',
          detail:
            "Pick a **Sex**, an **Age band** (**Under 5**, **5-12**, **13-17**, **18-59** or **60+**) or one **Test**. Clear a filter with the × in its box. Age is the patient's age on the day of the result.",
          shot: true,
          highlight: 'Age band',
          capture: [{ choose: 'Under 5', label: 'Age band' }],
        },
        {
          title: 'Export the figures',
          detail:
            'Click **Export CSV** to download the same figures as a spreadsheet file, using the filters you have set.',
        },
      ],
      tips: ["Only verified results are counted, so verify the day's work before you run the report."],
    },
  ],
  faqs: [
    {
      question: "Why can't the doctor see my result yet?",
      answer:
        'Results are released only when someone clicks Verify & release. A test showing Result Ready is still waiting for verification; you can find it on the Status board under "result ready".',
    },
    {
      question: 'How are the flags worked out?',
      answer:
        "From the test's reference ranges for the patient's sex and age on the day of the result. You never type a flag: H and L mean high and low, HH and LL mean critical, and an asterisk marks an answer other than the expected one.",
    },
    {
      question: 'Where do I record that the sample was collected?',
      answer:
        'Click **Mark sample collected** on the test card. If you save a result first, the sample is recorded as collected by you at that moment. The time and your name show as Collected on the test card and on the Status board.',
    },
    {
      question: 'Can I change a result after it is verified?',
      answer:
        'Yes, with Amend result. Enter the corrected values and a reason of at least five characters. The doctor is told the result was corrected, and the old and new values are kept under Amendments.',
    },
    {
      question: 'Which files can I attach?',
      answer:
        'PDF, Word (DOCX) and JPEG files, such as analyser printouts or scanned request forms. You can remove a file until the result is verified; after that it stays with the record.',
    },
    {
      question: 'Who can add or change tests?',
      answer:
        'Only administrators, on the Tests catalogue tab. Everyone in the lab can search it to check codes, sample types and prices.',
    },
  ],
};

export default guide;
