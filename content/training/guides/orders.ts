import { UserRoleEnum } from '@/enum/user.enum';
import type { CaptureAction, TrainingGuide } from '../types';

const { ADMIN, DOCTOR, LAB_TECH, NURSE } = UserRoleEnum;

/** The seeded chest X-ray is found by the patient's surname, whatever else is on the list. */
const openSeededXray: CaptureAction[] = [
  { fill: 'Kiggundu', placeholder: 'Search patient, MRN or order' },
  { click: 'X-ray, chest', role: 'button' },
  { waitFor: 'Ordered by' },
];

const guide: TrainingGuide = {
  slug: 'orders',
  tagline: 'Schedule, perform and report imaging and procedures without paper request forms.',
  summary:
    "Imaging & procedures turns every X-ray, scan, ECG and bedside procedure a doctor orders into a clear worklist for the people who do the work. Staff schedule, start and report each order on the test's own template, with findings checked against the normal pattern and the report ready to print. Administrators keep the catalogue, preparation instructions and report templates in the same place.",
  highlights: [
    'Separate worklists for radiology and for surgery and procedures, with urgent orders marked.',
    'Patient preparation shown when the doctor orders and again before the exam.',
    'Structured reports with findings, an impression and a Normal, Abnormal or Critical classification.',
    "Completed reports appear on the doctor's consultation and print in one click.",
    'Every order is billed automatically when it is placed.',
  ],
  lessons: [
    {
      slug: 'find-an-order',
      title: 'Find and open an order',
      goal: 'Use the radiology and procedure worklists to find the next order and see what was asked for.',
      roles: [LAB_TECH, NURSE, DOCTOR],
      minutes: 2,
      captureAs: 'lab',
      captureStart: '/orders',
      steps: [
        {
          title: 'Open Imaging & procedures',
          detail:
            'Click **Imaging & procedures** in the side bar. The numbers at the top show **Open radiology**, **Open procedures** and **Waiting to be scheduled**.',
          shot: true,
          highlight: 'Waiting to be scheduled',
          capture: [{ waitFor: 'Waiting to be scheduled' }],
        },
        {
          title: 'Pick the right list',
          detail:
            'Click **Radiology** for X-ray, ultrasound, ECG, echo, CT and MRI, or **Surgery and procedures** for dressings, suturing and operations. Each tab shows how many orders are open. Lab staff see the radiology list only.',
        },
        {
          title: 'Filter and search',
          detail:
            'The list opens on **Open** orders. Click **Completed** or **All** to see finished work. To find one patient, type a name, MRN or test in **Search patient, MRN or order**.',
          shot: true,
          highlight: 'Completed',
          capture: [{ fill: 'Kiggundu', placeholder: 'Search patient, MRN or order' }, { waitFor: 'Moses Kiggundu' }],
        },
        {
          title: 'Spot urgent orders',
          detail:
            'A red line on the left edge of a row marks an open **Urgent** or **Emergency** order, and the **Priority** column says which. Each row also shows who ordered it, when, and its **Status**.',
        },
        {
          title: 'Open the order',
          detail:
            'Click the order name, or anywhere on the row. A panel opens with the patient, category and priority, the **Reason for the order**, **Ordered by**, any **Scheduled for** time and the **Patient preparation**.',
          shot: true,
          highlight: 'Patient preparation',
          capture: [{ click: 'X-ray, chest', role: 'button' }, { waitFor: 'Ordered by' }],
        },
      ],
      tips: [
        'Work urgent and emergency orders first.',
        'Read the **Reason for the order** before the exam, so you know what the doctor is looking for.',
      ],
    },
    {
      slug: 'schedule-an-order',
      title: 'Schedule an order',
      goal: 'Give an order a date and time and make sure the patient is prepared.',
      roles: [LAB_TECH, NURSE],
      minutes: 2,
      captureAs: 'lab',
      captureStart: '/orders',
      steps: [
        {
          title: 'Open the requested order',
          detail:
            'On **Radiology** or **Surgery and procedures**, search for the patient and click the order. Orders waiting for a date show **Requested**.',
          capture: openSeededXray,
        },
        {
          title: 'Click Schedule',
          detail: 'Click **Schedule**. A **Date and time** box appears, set to one hour from now.',
          shot: true,
          highlight: 'Date and time',
          capture: [{ click: 'Schedule', role: 'button', exact: true }, { waitFor: 'Date and time' }],
        },
        {
          title: 'Pick the date and time',
          detail:
            'Change the date and time to the slot you have agreed with the patient. Times in the past cannot be picked.',
        },
        {
          title: 'Confirm the booking',
          detail:
            'Click **Schedule** at the bottom of the box. You will see **Order scheduled**; the panel closes and the order shows **Scheduled**. Click **Back** instead to leave it unscheduled.',
          shot: true,
          highlight: 'X-ray, chest',
          capture: [{ click: 'Schedule', role: 'button', exact: true }, { waitFor: 'Order scheduled' }],
        },
        {
          title: 'Tell the patient how to prepare',
          detail:
            'Give the patient the **Patient preparation** shown on the order, for example “Remove metal and jewellery from the chest area.” The doctor saw the same text when ordering.',
        },
      ],
      tips: [
        'Scheduling is optional: if the patient is already here, open the order and click **Start**.',
        'The booked time shows as **Scheduled for** when you open the order.',
      ],
    },
    {
      slug: 'cancel-an-order',
      title: 'Cancel an order that will not be done',
      goal: 'Cancel an imaging or procedure order with a clear reason, removing its unpaid charge.',
      roles: [LAB_TECH, NURSE, DOCTOR],
      minutes: 2,
      captureAs: 'lab',
      captureStart: '/orders',
      steps: [
        {
          title: 'Open the order',
          detail:
            'Search for the patient on **Radiology** or **Surgery and procedures** and click the order. Only orders that are not yet completed can be cancelled.',
          capture: openSeededXray,
        },
        {
          title: 'Click Cancel order',
          detail: 'Click **Cancel order** under the order details.',
          shot: true,
          highlight: 'Cancel order',
        },
        {
          title: 'Type the reason',
          detail:
            'A **Reason for cancelling** box appears. Type why, for example “Patient declined” or “Ordered twice by mistake”. A reason is required and stays on the order.',
          shot: true,
          highlight: 'Reason for cancelling',
          capture: [
            { click: 'Cancel order', role: 'button' },
            { waitFor: 'Reason for cancelling' },
            { fill: 'Ordered twice by mistake', label: 'Reason for cancelling' },
          ],
        },
        {
          title: 'Confirm the cancellation',
          detail:
            'Click the red **Cancel order** button at the bottom of the box, or **Back** to keep the order. You will see **Order cancelled**. The order leaves the **Open** list and shows **Cancelled** under **Completed**, and its unpaid charge is removed from the bill.',
        },
        {
          title: 'Let the doctor know',
          detail:
            "The doctor sees the order as **Cancelled** on the consultation. If it changes the patient's care, message the doctor as well.",
        },
      ],
      tips: ['Write a reason the doctor will understand without having to ask you.'],
    },
    {
      slug: 'report-imaging',
      title: 'Perform an X-ray and write the report',
      goal: 'Start an imaging order, record findings on its template, write the impression and classify the result.',
      roles: [LAB_TECH, NURSE, DOCTOR],
      minutes: 5,
      video: true,
      captureAs: 'lab',
      captureStart: '/orders',
      steps: [
        {
          title: 'Open the order',
          detail:
            'On **Radiology**, search for the patient and click the order. Check the **Reason for the order** and the **Patient preparation**.',
          shot: true,
          highlight: 'Start',
          capture: openSeededXray,
        },
        {
          title: 'Click Start',
          detail:
            'When the patient is ready, click **Start**. You will see **Order started**, the status becomes **In Progress** and the panel closes. Now do the examination.',
          capture: [{ click: 'Start', role: 'button', exact: true }, { waitFor: 'Order started' }],
        },
        {
          title: 'Open Report findings',
          detail:
            "Open the order again and click **Report findings**. (For a procedure the button is **Record operation notes**.) The form shows the test's template in sections, such as **Findings**.",
          shot: true,
          highlight: 'Findings',
          capture: [
            { click: 'X-ray, chest', role: 'button' },
            { click: 'Report findings', role: 'button' },
            { waitFor: 'Impression' },
          ],
        },
        {
          title: 'Record each finding',
          detail:
            'Choose an answer for each finding, for example **Lungs** and **Heart size**. The first answer in each list is the normal one; anything else is outside the normal pattern. Use **Other findings** for anything else. Required findings must be filled in.',
          shot: true,
          highlight: 'Lungs',
          capture: [
            { choose: 'Consolidation', label: 'Lungs' },
            { choose: 'Normal', label: 'Heart size' },
          ],
        },
        {
          title: 'Write the impression',
          detail:
            'Type your conclusion in **Impression**, for example “Right lower lobe consolidation, in keeping with pneumonia.” It is required for imaging.',
          capture: [{ fill: 'Right lower lobe consolidation, in keeping with pneumonia.', label: 'Impression' }],
        },
        {
          title: 'Check the classification',
          detail:
            'Under **Classification**, the form suggests **Normal**, **Abnormal** or **Critical** from the findings and says “Suggested from the flagged findings; change it if you disagree.” Click another option if you disagree, but a result with findings outside the normal pattern cannot be classified **Normal**.',
          shot: true,
          highlight: 'Abnormal',
        },
        {
          title: 'Complete the order',
          detail:
            "Add anything else in **Additional notes** and click **Complete order**. You will see **Order completed**. The report appears on the doctor's consultation, and the patient leaves the radiology list once all their imaging is done.",
          capture: [{ click: 'Complete order', role: 'button' }, { waitFor: 'Order completed' }],
        },
        {
          title: 'Print the report',
          detail:
            'Click **Completed** above the list and open the order. The **Report** shows the findings with their flags, the **Impression** and the classification. Click **Print** to open it for printing.',
          shot: true,
          highlight: 'Print',
          capture: [
            { click: 'Completed', role: 'radio' },
            { click: 'X-ray, chest', role: 'button' },
            { waitFor: 'Impression' },
          ],
        },
      ],
      tips: [
        "Write the impression as the answer to the doctor's question in **Reason for the order**.",
        'Choose **Critical** for a finding that needs action now, and phone the doctor straight away.',
      ],
    },
    {
      slug: 'record-procedure',
      title: 'Record a procedure',
      goal: 'Carry out a bedside procedure order and record what was done, any complications and the aftercare.',
      roles: [NURSE, DOCTOR],
      minutes: 4,
      steps: [
        {
          title: 'Open the procedure order',
          detail:
            'Click **Surgery and procedures** and open the order, for example **Wound dressing**. Read the **Reason for the order** and any **Patient preparation**.',
          shot: true,
          highlight: 'Surgery and procedures',
        },
        {
          title: 'Click Start',
          detail:
            'When you begin, click **Start**. You will see **Order started**, and the status becomes **In Progress**.',
        },
        {
          title: 'Open Record operation notes',
          detail:
            "Open the order again and click **Record operation notes**. The form shows the procedure's template, for example **Site** and **Procedure performed** under **Procedure**, and **Complications**, **Outcome** and **Aftercare instructions** under **Outcome**.",
          shot: true,
          highlight: 'Record operation notes',
        },
        {
          title: 'Fill in what was done',
          detail:
            'Type the **Site** and **Procedure performed**, choose **Complications** (**None** if there were none) and the **Outcome**, and write the **Aftercare instructions** you gave the patient.',
        },
        {
          title: 'Complete the procedure order',
          detail:
            'Add any detail in **Operation notes** and click **Complete order**. You will see **Order completed**. Procedures need no impression or classification.',
        },
        {
          title: 'Print the record if needed',
          detail:
            'Click **Completed** above the list and open the order to see the **Procedure record**. Click **Print** if the patient needs a copy.',
        },
      ],
      tips: [
        'For a procedure without a template, **Operation notes** must be filled in.',
        'Major surgery forms also ask for the surgeon, anaesthesia, blood loss and the post-operative plan.',
      ],
    },
    {
      slug: 'catalogue-setup',
      title: 'Set up the imaging and procedure catalogue',
      goal: 'Add or change an imaging test or procedure: its preparation, duration, report template and whether it can be ordered.',
      roles: [ADMIN],
      minutes: 6,
      captureAs: 'admin',
      captureStart: '/orders',
      steps: [
        {
          title: 'Open the Catalogue tab',
          detail:
            'On **Imaging & procedures**, click **Catalogue** (administrators only) and search by code or name. Each entry shows its **Code**, **Name**, **Category**, **Template** (number of fields, or **Notes only**), **Price** and status.',
          shot: true,
          highlight: 'Catalogue',
          capture: [
            { click: 'Catalogue', role: 'button', exact: true },
            { fill: 'XR-CHEST', placeholder: 'Search code or name' },
            { waitFor: 'X-ray, chest' },
          ],
        },
        {
          title: 'Add or edit an entry',
          detail:
            'Click **New entry**, or **Edit** on a row. Choose the **Type**, **Radiology** or **Surgery and procedures**, then fill in **Code**, **Abbreviation**, **Price (UGX)**, **Name**, **Category** and **Duration (minutes)**. Code, name and price are required.',
          shot: true,
          highlight: 'Price (UGX)',
          capture: [{ click: 'Edit', role: 'button', exact: true }, { waitFor: 'Patient preparation' }],
        },
        {
          title: 'Write the patient preparation',
          detail:
            'Type clear instructions in **Patient preparation**, for example “Nothing to eat or drink for 8 hours before surgery.” Doctors see it when they order, and staff see it on every open order. Add a short **Description** if it helps.',
          shot: true,
          highlight: 'Patient preparation',
        },
        {
          title: 'Build the report template',
          detail:
            'Under **Result template**, click **Add field** for each finding the report needs, with a **Key**, a **Label** and a **Type**. For a list of answers, choose **Select**, type the **Options (comma-separated)** and put the normal answer under **Normal answers (comma-separated; anything else is flagged)**. With no fields, staff write free-text notes only.',
          shot: true,
          highlight: 'Add field',
        },
        {
          title: 'Save and make it orderable',
          detail:
            "Tick **Active (can be ordered)** and click **Create entry** or **Save changes**. You will see **Entry created** or **Entry updated**. Only active entries appear in the doctor's list; use **Deactivate** on the row to stop new orders.",
        },
        {
          title: 'Set discounts in Services',
          detail:
            'The **Price** here is what is billed when the entry is ordered. The **lowest price** a cashier may give is set in **Services**; leave it blank there to keep the price fixed.',
        },
      ],
      tips: [
        'List the normal answer first in **Options** so staff find it quickly, and add it to **Normal answers** so every other answer is flagged.',
      ],
    },
  ],
  faqs: [
    {
      question: "Why can't I see Surgery and procedures?",
      answer:
        'Lab staff see the Radiology list only. Doctors, nurses and administrators see both lists, and only administrators see Catalogue.',
    },
    {
      question: 'Do I have to schedule an order?',
      answer: 'No. Scheduling is for orders done later. If the patient is here, open the order and click Start.',
    },
    {
      question: "Why won't it let me choose Normal?",
      answer:
        'When a finding is outside the normal pattern, the result must be classified Abnormal or Critical. The form suggests a classification from the findings, but you make the final choice.',
    },
    {
      question: 'Can I change a report after completing the order?',
      answer:
        'No, a completed order is final. Tell the ordering doctor; if the study must be repeated, the doctor places a new order.',
    },
    {
      question: 'What happens to the bill when an order is cancelled?',
      answer:
        "Cancelling an unpaid order removes its charge from the patient's bill. A reason is always required and is kept on the order.",
    },
    {
      question: 'Where are prices set?',
      answer:
        'The price of each entry is set in the Catalogue. The lowest price allowed for discounts is set by an administrator in Services.',
    },
  ],
};

export default guide;
