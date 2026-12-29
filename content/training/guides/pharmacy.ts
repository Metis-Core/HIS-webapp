import { UserRoleEnum } from '@/enum/user.enum';
import type { TrainingGuide } from '../types';

const { ADMIN, DOCTOR, NURSE, PHARMACIST } = UserRoleEnum;

const guide: TrainingGuide = {
  slug: 'pharmacy',
  tagline: 'Dispense from a live queue, with stock taken off automatically.',
  summary:
    "Pharmacy shows everyone waiting for medicines, with each patient's open prescriptions listed in the queue. **Dispense** opens a panel where you give all or part of each medicine from the pharmacy store; what is still due stays on the prescription for later, or is closed as **Won't be given** with a reason and comes off the bill if unpaid. Stock levels in units and packs are one tab away, and the team is warned when a medicine falls to its reorder level.",
  highlights: [
    "A live waiting queue showing every patient's open prescriptions.",
    'Give all or part of each medicine; what is still due is tracked on the prescription.',
    "Close what won't be given, with a reason; it comes off the bill if unpaid.",
    'Patients leave the queue automatically when everything is dispensed.',
    'Stock shown in units and packs, with reorder levels and low-stock alerts.',
    'Doctors and nurses can see at a glance whether a prescription has been collected.',
  ],
  lessons: [
    {
      slug: 'waiting-queue',
      title: 'Work the pharmacy waiting queue',
      goal: 'See who is waiting for medicines, call them and keep the queue moving.',
      roles: [PHARMACIST],
      minutes: 3,
      captureAs: 'pharmacist',
      captureStart: '/pharmacy',
      steps: [
        {
          title: 'Open Pharmacy',
          detail:
            'Click **Pharmacy** in the side bar. The numbers at the top show **Waiting**, **Pending**, **Partly dispensed** and **Dispensed**. The page opens on the **Waiting** tab.',
          shot: true,
          highlight: 'Waiting',
          capture: [{ waitFor: 'David Ochieng' }],
        },
        {
          title: "Read each patient's row",
          detail:
            'Each row shows the patient and MRN, the open medicines under **Prescriptions**, the queue number under **Sequence** and the **Status**. Urgent patients carry a red or yellow tag and are listed first.',
        },
        {
          title: 'Call the patient',
          detail:
            "Click **Call** in the patient's row. You will see **Patient called**, and the status changes to **Called**.",
        },
        {
          title: 'Start serving',
          detail:
            'When the patient reaches the counter, click **Start**. You will see **Service started**, and the status changes to **In Service**.',
        },
        {
          title: 'Check the prescription details',
          detail:
            'Click **Pending** to see each open prescription with its **Status** and each medicine with how much has been given, for example **0 of 15 given**. Click **Print** to print a prescription.',
          shot: true,
          highlight: 'Print',
          capture: [{ click: 'Pending', role: 'button', exact: true }, { waitFor: 'given' }],
        },
        {
          title: 'Dispense the medicines',
          detail:
            "Click **Dispense** in the patient's row on **Waiting**, or on the prescription in **Pending**. A panel opens where you choose how much of each medicine to give (see the next lesson).",
        },
        {
          title: 'Complete or skip the patient',
          detail:
            "Dispensing the visit's last prescription takes the patient off the list for you. If the patient leaves with something still pending, click **Complete**. If the patient has gone, click **Skip**, then **Skip patient**.",
        },
      ],
      tips: [
        'The queue refreshes by itself every 15 seconds.',
        'Serve urgent patients first; they are placed at the top of the list.',
      ],
    },
    {
      slug: 'dispense',
      title: 'Dispense a prescription',
      goal: 'Give all or part of a prescription and take it off stock.',
      roles: [PHARMACIST],
      minutes: 3,
      video: true,
      captureAs: 'pharmacist',
      captureStart: '/pharmacy',
      steps: [
        {
          title: 'Find the prescription',
          detail:
            "On **Pharmacy**, click **Pending** and type the patient's name or MRN in **Search patient / MRN**. You can also dispense straight from **Waiting** with **Dispense** in the patient's row.",
          shot: true,
          highlight: 'Pending',
          capture: [
            { click: 'Pending', role: 'button', exact: true },
            { fill: 'Ochieng', placeholder: 'Search patient / MRN' },
            { waitFor: 'David Ochieng' },
          ],
        },
        {
          title: 'Check the items',
          detail:
            'Each medicine shows how much has been given so far, for example **Amoxicillin 500 mg Capsule · 0 of 15 given**. Check the medicine, strength and quantity against the prescription. Quantities are single units, such as tablets, capsules or bottles. Click **Print** if you need it on paper.',
        },
        {
          title: 'Click Dispense',
          detail:
            "Click **Dispense** on the prescription. The **Dispense** panel opens with the patient's name and MRN.",
          shot: true,
          highlight: 'Give now',
          capture: [{ click: 'Dispense', role: 'button', exact: true }, { waitFor: 'Give now' }],
        },
        {
          title: 'Choose how much to give',
          detail:
            '**Store** starts on **Main pharmacy**. Each medicine shows **Prescribed**, **Already given**, **Still due** and **In stock**, and **Give now** starts at what is still due. To give part, lower **Give now**, for example to 10 capsules; type 0 to leave a medicine for later. A warning such as **Only 8 in stock** means the store cannot cover it.',
          shot: true,
          highlight: 'In stock',
          capture: [{ fill: '10', label: 'Give now: Amoxicillin' }],
        },
        {
          title: 'Add a note if it helps',
          detail:
            'Type in **Notes (optional)**, for example "Rest to collect on Friday", so colleagues know what was agreed with the patient.',
          capture: [{ fill: 'Rest to collect on Friday', label: 'Notes (optional)' }],
        },
        {
          title: 'Click Dispense',
          detail:
            "Click **Dispense**. You see **Dispensed**, or **Part dispensed — 5 still due** when something is left. The store's stock goes down by what you gave, and the prescribing doctor is notified. A part-given prescription shows **Partly dispensed** and, for each medicine, how much was given, for example **10 of 15 given**.",
          shot: true,
          highlight: 'of 15 given',
          capture: [{ click: 'Dispense', role: 'button', exact: true }, { waitFor: 'still due' }],
        },
        {
          title: 'Let the patient move on',
          detail:
            'When every prescription on the visit has been given in full, or the rest closed, the patient leaves **Waiting** and moves to their next stage. If they leave with something still due, click **Complete** on their **Waiting** row; the prescription stays in **Pending** for them to collect later.',
          shot: true,
          highlight: 'Waiting',
          capture: [{ click: 'Waiting', role: 'button' }],
        },
        {
          title: 'Handle a failed dispense',
          detail:
            'If a message says **Insufficient stock for** a medicine, nothing on that prescription was given. The message stays until you close it. Lower **Give now** to what is in stock, or see the next lesson.',
        },
      ],
      tips: [
        'Give only what you hand over: anything still due stays on the prescription for later.',
        'Only pharmacists and administrators see **Dispense**. Doctors and administrators can cancel a prescription.',
      ],
    },
    {
      slug: 'check-stock',
      title: 'Check stock on the Medications tab',
      goal: 'See how much of a medicine the pharmacy store holds, in units and packs, and when to reorder.',
      roles: [PHARMACIST],
      minutes: 2,
      captureAs: 'pharmacist',
      captureStart: '/pharmacy',
      steps: [
        {
          title: 'Open Medications',
          detail:
            'On **Pharmacy**, click **Medications**. The tab shows how many active medicines there are, for example **Medications (120)**.',
          shot: true,
          highlight: 'Medications',
          capture: [{ click: 'Medications', role: 'button' }, { waitFor: 'Reorder at' }],
        },
        {
          title: 'Search for the medicine',
          detail:
            'Type a name, SKU or manufacturer in **Search medication / SKU / manufacturer**, for example **amoxicillin**.',
          shot: true,
          highlight: 'In stock',
          capture: [
            { fill: 'amoxicillin', placeholder: 'Search medication / SKU / manufacturer' },
            { waitFor: 'MED-AMX500C' },
          ],
        },
        {
          title: 'Read the stock level',
          detail:
            '**In stock** is what the pharmacy store holds, in single units and in packs, for example **250 PCS (2 BOX + 50 PCS)** for a medicine packed 100 to a box. **Unit price** is the price of one unit, and **Reorder at** is the minimum level.',
        },
        {
          title: 'Act before it runs out',
          detail:
            'When a dispense takes a medicine down to its reorder level, pharmacists get a **Low stock** notification, and an **Out of stock** one at zero. To order or receive stock, click **Manage in inventory →**.',
        },
      ],
      tips: ['Check the stock before a large prescription so you can warn the patient early.'],
    },
    {
      slug: 'short-stock',
      title: "Give the rest, or close what won't be given",
      goal: 'Finish a part-dispensed prescription, or close what is still due with a reason so it comes off the bill.',
      roles: [PHARMACIST],
      minutes: 3,
      video: true,
      captureAs: 'pharmacist',
      captureStart: '/pharmacy',
      steps: [
        {
          title: 'Find a part-dispensed prescription',
          detail:
            'On **Pending**, a prescription that was partly given shows **Partly dispensed**, and each medicine shows how much was given, for example **10 of 15 given**.',
          shot: true,
          highlight: 'of 15 given',
          capture: [
            { click: 'Pending', role: 'button', exact: true },
            { fill: 'Ochieng', placeholder: 'Search patient / MRN' },
            { waitFor: 'of 15 given' },
          ],
        },
        {
          title: 'Give the rest when the patient comes back',
          detail:
            'Click **Dispense the rest**. The panel opens with only what is still due. Check **In stock**, then click **Dispense**.',
          shot: true,
          highlight: 'Still due',
          capture: [{ click: 'Dispense the rest', role: 'button' }, { waitFor: 'Give now' }],
        },
        {
          title: "Or close what won't be given",
          detail:
            "If the rest will not be given, for example the medicine is out of stock and the patient will buy it elsewhere, close the panel and click **Won't be given**.",
          capture: [
            { click: 'Close', role: 'button', exact: true },
            { click: "Won't be given", role: 'button' },
            { waitFor: 'Close what' },
          ],
        },
        {
          title: 'Give the reason',
          detail:
            '**Close what\'s still due?** lists each medicine with how much is still due. Type the **Reason**, for example "Out of stock; patient will buy elsewhere", then click **Won\'t be given**. **Keep it due** goes back without changing anything.',
          shot: true,
          highlight: 'Reason',
          capture: [{ fill: 'Out of stock; patient will buy elsewhere', label: 'Reason' }],
        },
        {
          title: 'Check the result',
          detail:
            'You see **Rest marked as not given**. The prescription is now **Dispensed**, and the medicine shows **Not given:** with your reason. If it had not been paid for, the part that was not given comes off the bill; what was given stays on it.',
          shot: true,
          highlight: 'Not given',
          capture: [
            { click: "Won't be given", role: 'button' },
            { waitFor: 'Rest marked as not given' },
            { click: 'All prescriptions', role: 'button' },
            { waitFor: 'Not given' },
          ],
        },
        {
          title: 'When stock is short',
          detail:
            'If **Dispense** shows **Insufficient stock for** a medicine, nothing on that prescription was given and no stock moved. Open **Medications** to check **In stock**; stock in another store must be moved to the pharmacy store in **Inventory** first. If none can be found, give what you can, then close the rest or ask the prescriber in **Messages** to change the medicine.',
        },
      ],
      tips: [
        'Tell the patient straight away when a medicine is out of stock, so they do not wait for nothing.',
        'Doctors can still cancel a prescription. Medicine already given stays on the bill.',
      ],
    },
    {
      slug: 'cancel-prescription',
      title: 'Cancel a prescription',
      goal: 'Stop a prescription that should not be dispensed and remove its unpaid charges.',
      roles: [DOCTOR, ADMIN],
      minutes: 2,
      steps: [
        {
          title: 'Open Pharmacy',
          detail: 'Click **Pharmacy** in the side bar and open the **Pending** tab.',
          shot: true,
          highlight: 'Pending',
        },
        {
          title: 'Find the prescription',
          detail:
            "Type the patient's name or MRN in **Search patient / MRN**. Check the **Items** so you cancel the right prescription.",
        },
        {
          title: 'Click Cancel',
          detail: 'Click **Cancel** at the end of the row. A box asks you to confirm and lists the medicines.',
          shot: true,
          highlight: 'Cancel prescription',
        },
        {
          title: 'Confirm or keep it',
          detail:
            'Click **Cancel prescription**, or **Keep prescription** to go back. You will see **Prescription cancelled**: the status becomes **Cancelled**, medicines not yet given are cancelled and unpaid charges come off the bill. A fully dispensed prescription cannot be cancelled.',
        },
        {
          title: 'Prescribe the replacement',
          detail:
            "If the patient needs something else, prescribe it from the consultation's **Prescriptions** tab while the consultation is still open.",
        },
      ],
      tips: [
        'Only doctors and administrators see **Cancel**. A pharmacist who spots a problem should tell the prescriber in **Messages**.',
      ],
    },
    {
      slug: 'check-dispensing',
      title: 'Check whether medicines were dispensed',
      goal: "Find out whether a patient's prescription has been collected.",
      roles: [DOCTOR, NURSE],
      minutes: 2,
      captureAs: 'nurse',
      captureStart: '/pharmacy',
      steps: [
        {
          title: 'Open All prescriptions',
          detail:
            'Click **Pharmacy** in the side bar, then **All prescriptions**. It lists every prescription, newest first.',
          shot: true,
          highlight: 'All prescriptions',
          capture: [{ click: 'All prescriptions', role: 'button' }, { waitFor: 'given' }],
        },
        {
          title: 'Search for the patient',
          detail: 'Type the name or MRN in **Search patient / MRN**.',
          shot: true,
          highlight: 'David Ochieng',
          capture: [{ fill: 'Ochieng', placeholder: 'Search patient / MRN' }, { waitFor: 'David Ochieng' }],
        },
        {
          title: 'Read the status',
          detail:
            '**Pending** means nothing has been given yet, **Partly dispensed** means part was given, **Dispensed** means it is finished and **Cancelled** means it was stopped. Each medicine shows units given out of units prescribed, for example **10 of 15 given**, and **Not given:** with the reason when the rest was closed.',
        },
        {
          title: 'Check from the consultation',
          detail:
            "Doctors see the same on the consultation's **Prescriptions** tab, where each medicine shows, for example, **10/15 dispensed**, or **Not given** when the rest was closed.",
        },
        {
          title: 'Print a copy',
          detail: 'Click **Print** on the row to print the prescription.',
        },
      ],
      tips: ['Leave dispensing to the pharmacy: only pharmacists and administrators can dispense.'],
    },
  ],
  faqs: [
    {
      question: 'Why did dispensing fail with "Insufficient stock"?',
      answer:
        'The pharmacy store does not hold enough of that medicine. Nothing on that prescription was dispensed and no stock moved; the message says how much is available. Receive or transfer stock in Inventory, or ask the prescriber to change the medicine or quantity.',
    },
    {
      question: 'Can I dispense part of a prescription?',
      answer:
        "Yes. In the **Dispense** panel, lower **Give now** for a medicine, or type 0 to leave it for later. What is still due stays on the prescription: give it later with **Dispense the rest**, or click **Won't be given** and give a reason to close it. If it is unpaid, the part not given comes off the bill.",
    },
    {
      question: 'Who can cancel a prescription?',
      answer:
        'The prescribing doctor or an administrator, from the Pending or All prescriptions tab. Pharmacists should ask the prescriber.',
    },
    {
      question: 'Why is the patient still in the queue after dispensing?',
      answer:
        'A patient leaves the pharmacy queue only when every prescription on the visit is dispensed. Check Pending for another prescription, or click Complete if the patient has collected everything they will take.',
    },
    {
      question: 'Which store is the stock taken from?',
      answer:
        'The active main pharmacy store. If none is set up, the page shows "No active inventory store" and dispensing stops until an administrator adds one in Inventory.',
    },
    {
      question: 'When are medicines billed?',
      answer:
        "When the doctor prescribes, each medicine is added to the patient's bill. Cancelling a prescription removes its unpaid charges.",
    },
  ],
};

export default guide;
