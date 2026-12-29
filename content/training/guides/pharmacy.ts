import { UserRoleEnum } from '@/enum/user.enum';
import type { TrainingGuide } from '../types';

const { ADMIN, DOCTOR, NURSE, PHARMACIST } = UserRoleEnum;

const guide: TrainingGuide = {
  slug: 'pharmacy',
  tagline: 'Dispense from a live queue, with stock taken off automatically.',
  summary:
    "Pharmacy shows everyone waiting for medicines, with each patient's open prescriptions listed in the queue. One click dispenses everything still due from the pharmacy store, takes it off stock and moves the patient on once the visit's prescriptions are complete. Stock levels in units and packs are one tab away, and the team is warned when a medicine falls to its reorder level.",
  highlights: [
    "A live waiting queue showing every patient's open prescriptions.",
    "One-click dispensing that takes the medicines off the pharmacy store's stock.",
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
            'Click **Pharmacy** in the side bar. The numbers at the top show **Waiting**, **Pending**, **Partial** and **Dispensed**. The page opens on the **Waiting** tab.',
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
            'Click **Pending** to see each open prescription with its **Items**, its **Progress** (units given out of units prescribed) and its **Status**. Click **Print** to print a prescription.',
          shot: true,
          highlight: 'Print',
          capture: [{ click: 'Pending', role: 'button', exact: true }, { waitFor: 'Progress' }],
        },
        {
          title: 'Dispense the medicines',
          detail:
            "Click **Dispense** in the patient's row on **Waiting**, or on the prescription in **Pending**. Everything still due is given out in one step (see the next lesson).",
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
      goal: 'Hand over a prescription and take it off stock in one step.',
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
            'Read the **Items** and the **Progress**: for example **0/21** means none of the 21 units has been given yet. Check each medicine, strength and quantity against the prescription. Click **Print** if you need it on paper.',
        },
        {
          title: 'Count out the medicines',
          detail:
            'Quantities are single units, such as tablets, capsules or bottles: the same unit the store counts in.',
        },
        {
          title: 'Click Dispense',
          detail:
            'Click **Dispense** on the prescription. Everything still due is issued from the pharmacy store at once.',
          shot: true,
          highlight: 'Dispense',
        },
        {
          title: 'Check it is dispensed',
          detail:
            "You will see **Dispensing…** and then **Dispensed**, and the prescription leaves **Pending**. Click **All prescriptions** to see it marked **Dispensed** with full progress. The prescribing doctor is notified, and the store's stock goes down by the same amount.",
          shot: true,
          highlight: 'All prescriptions',
          capture: [
            { click: 'Dispense', role: 'button', exact: true },
            { waitFor: 'No prescriptions match your search' },
            { click: 'All prescriptions', role: 'button' },
            { waitFor: 'David Ochieng' },
          ],
        },
        {
          title: 'Let the patient move on',
          detail:
            'If that was the last open prescription for the visit, the patient leaves **Waiting** by themselves and moves to their next stage. If not, check **Pending** for the rest.',
          shot: true,
          highlight: 'Waiting',
          capture: [{ click: 'Waiting', role: 'button' }],
        },
        {
          title: 'Handle a failed dispense',
          detail:
            'If a message says **Insufficient stock for** a medicine, nothing on that prescription was given. The message stays until you close it; see the lesson on short stock.',
        },
      ],
      tips: [
        'The button gives the full quantity still due, so dispense only when you are handing everything over.',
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
      title: 'When stock is short or a prescription is part-dispensed',
      goal: 'Handle a prescription the pharmacy store cannot fill in full.',
      roles: [PHARMACIST],
      minutes: 3,
      steps: [
        {
          title: 'Read the message',
          detail:
            "If **Dispense** shows **Insufficient stock for** a medicine, with the amounts available and requested, nothing on that prescription was given and no stock moved. When you dispense from **Waiting**, a patient's prescriptions are handled one after another, so check **Pending** to see which were done.",
          shot: true,
          highlight: 'Pending',
        },
        {
          title: 'Check what is in stock',
          detail:
            'Open **Medications** and search for the medicine to see **In stock**. Stock held in another store must be transferred to the pharmacy store in **Inventory** before you can dispense it.',
        },
        {
          title: 'Agree a change with the prescriber',
          detail:
            'If no stock can be found, use **Messages** to ask the prescriber to change the medicine or the quantity. Only the prescriber or an administrator can cancel the prescription.',
        },
        {
          title: 'Understand Partially Dispensed',
          detail:
            '**Partially Dispensed**, counted under **Partial** at the top, means part of the prescription was given earlier. **Progress** shows how much, for example **10/21**. **Dispense** gives the rest once the stock is there.',
          shot: true,
          highlight: 'Partial',
        },
        {
          title: 'Close the queue stage',
          detail:
            'If the patient leaves without the rest, click **Complete** on their **Waiting** row so the queue moves on. The prescription stays in **Pending** until it is dispensed or cancelled.',
        },
      ],
      tips: ['Tell the patient straight away when a medicine is out of stock, so they do not wait for nothing.'],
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
          capture: [{ click: 'All prescriptions', role: 'button' }, { waitFor: 'Progress' }],
        },
        {
          title: 'Search for the patient',
          detail: 'Type the name or MRN in **Search patient / MRN**.',
          shot: true,
          highlight: 'Progress',
          capture: [{ fill: 'Ochieng', placeholder: 'Search patient / MRN' }, { waitFor: 'David Ochieng' }],
        },
        {
          title: 'Read the status',
          detail:
            '**Pending** means nothing has been given yet, **Partially Dispensed** means part was given, **Dispensed** means everything was given and **Cancelled** means it was stopped. **Progress** shows units given out of units prescribed.',
        },
        {
          title: 'Check from the consultation',
          detail:
            "Doctors see the same on the consultation's **Prescriptions** tab, where each medicine shows, for example, **15/15 dispensed**.",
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
        'Not from this screen: Dispense always gives the full quantity still due on every line. A prescription marked Partially Dispensed had part given earlier, and Dispense gives the rest.',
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
