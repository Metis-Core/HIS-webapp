import { UserRoleEnum } from '@/enum/user.enum';
import type { TrainingGuide } from '../types';

const { ADMIN, PHARMACIST, LAB_TECH } = UserRoleEnum;

const STOCK_STAFF = [PHARMACIST, LAB_TECH, ADMIN];

const guide: TrainingGuide = {
  slug: 'inventory',
  tagline: 'Know what is on every shelf, before it runs out.',
  summary:
    'Inventory keeps a live count of medicines, lab reagents and supplies in every store, in the units you dispense and the packs you buy. Every delivery, correction and dispensed item is recorded with a running balance, and deliveries keep their batch number and expiry date, so each number can be traced. Low-stock warnings reach the right people before a shelf runs empty.',
  highlights: [
    'Receive by the box; the system counts the tablets for you.',
    'One view of every store, with a warning on anything at or below its reorder level.',
    'Batch numbers and expiry dates kept with every delivery.',
    'A full movement history with a running balance, ready for audits and stock counts.',
    'Low-stock alerts sent to pharmacy or lab staff and to administrators.',
  ],
  lessons: [
    {
      slug: 'check-stock-levels',
      title: 'Check how much stock you have',
      goal: 'Find any item and see how much is on hand, in which store, and whether it is running low.',
      roles: STOCK_STAFF,
      minutes: 3,
      video: true,
      captureAs: 'pharmacist',
      captureStart: '/inventory',
      steps: [
        {
          title: 'Open Inventory',
          detail:
            'Click **Inventory** in the side bar. The cards at the top count **Active items**, items on **Low stock**, **Total SKUs** (every item code) and **Stock movements**. The **Items** tab opens first. Lab staff see only reagents and consumables in the laboratory stores.',
          shot: true,
          highlight: 'Active items',
          capture: [{ waitFor: 'Active items' }],
        },
        {
          title: 'Search for the item',
          detail:
            'Type part of the name or the item code in **Search SKU / name**, for example **Paracetamol 500**. The list narrows as you type. When a medicine comes in several forms, such as tablets and syrup, search by the code in the **SKU** column instead.',
          capture: [{ fill: 'Paracetamol 500', placeholder: 'Search SKU / name' }, { waitFor: 'Showing 1–1 of 1' }],
        },
        {
          title: 'Read On hand, Pack and Reorder at',
          detail:
            '**On hand** is the total in all stores, counted in the unit you dispense, with whole packs in brackets, for example **400 PCS (4 BOX)**. An amber badge with a warning sign means the item is at or below its **Reorder at** level. **Pack** shows how it is bought, such as **100 PCS / BOX**.',
          shot: true,
          highlight: 'On hand',
        },
        {
          title: 'See stock in each store',
          detail:
            'Click the **Stock levels** tab. Each row is one item in one store, with **Available**, **Reorder at** and **Last restock** (the last time stock was added). A badge ending in **low** or **out** shows what that store needs. The search box works here too.',
          shot: true,
          highlight: 'Stock levels',
          capture: [
            { click: 'Stock levels', role: 'button' },
            { fill: 'Paracetamol', placeholder: 'Search SKU / name' },
            { pause: 1000 },
          ],
        },
        {
          title: 'Check the Low stock tab',
          detail:
            'Click **Low stock**. The number on the tab counts the items, store by store, that are at or below their reorder level. Click **Restock** on a row to record a delivery for it.',
          capture: [{ click: 'Low stock', role: 'button' }],
        },
      ],
      tips: [
        'Stock is always counted in the unit you dispense, such as tablets. The packs in brackets only help you check the shelf.',
        'If an item is not in the list at all, it has not been set up yet. Ask an administrator to add it.',
      ],
    },
    {
      slug: 'receive-stock',
      title: 'Receive a delivery into a store',
      goal: 'Add a delivery to the right store, counted in boxes or single units, with its batch number and expiry date.',
      roles: STOCK_STAFF,
      minutes: 4,
      video: true,
      captureAs: 'pharmacist',
      captureStart: '/inventory',
      steps: [
        {
          title: 'Find the item you received',
          detail:
            'On the **Items** tab, search for the item by name or SKU. Check the strength and form match the delivery note: Paracetamol 500 mg tablets and Paracetamol syrup are different items.',
          shot: true,
          highlight: 'Add / adjust stock',
          capture: [{ fill: 'Paracetamol 500', placeholder: 'Search SKU / name' }, { waitFor: 'Showing 1–1 of 1' }],
        },
        {
          title: 'Click Add / adjust stock',
          detail:
            "Click **Add / adjust stock** on the item's row. A panel opens on the right, titled **Stock:** and the item name. **Restock** on the **Low stock** tab and **Add / adjust** on the **Stock levels** tab open the same panel.",
          capture: [{ click: 'Add / adjust stock', role: 'button' }, { waitFor: 'Counted in' }],
        },
        {
          title: 'Choose the store and action',
          detail:
            "Check **Store**: it starts on the store chosen in the **Store** filter, or on the row's store when you clicked **Restock**. If it says **Choose a store**, pick the store the delivery is going into, such as **Main pharmacy**. Keep **Action** on **Receive stock (add)**. **On hand now** shows what that store already holds. Receiving into the wrong store is the most common mistake: the medicine then looks missing where it is needed.",
          shot: true,
          highlight: 'On hand now',
          capture: [
            { choose: 'Main pharmacy', label: 'Store' },
            { choose: 'Receive stock (add)', label: 'Action' },
          ],
        },
        {
          title: 'Enter the quantity and unit',
          detail:
            'Type the number in **Quantity**, then check **Counted in**. For items bought in packs it starts on the pack, for example **BOX (100 PCS each)**, so 2 means 2 boxes, or 200 tablets. Choose **PCS (single units)** to count loose tablets. The line **After this change** shows the new balance before you save.',
          shot: true,
          highlight: 'After this change',
          capture: [{ fill: '2', label: 'Quantity' }, { waitFor: 'After this change' }],
        },
        {
          title: 'Add the batch number and expiry',
          detail:
            'Copy the **Batch number** and **Expiry date** from the pack or the delivery note. Both are shown on the **Transactions** tab, which is how expired batches are found later. If one delivery has two expiry dates, save each batch separately.',
          capture: [
            { fill: 'PCM-2611-07', label: 'Batch number' },
            { fill: '2028-11-30', label: 'Expiry date' },
          ],
        },
        {
          title: 'Save the delivery',
          detail:
            'Add the supplier or delivery note number in **Notes** if you like, then click **Save**. You see **Stock updated** and the panel closes. If you see **Enter a whole number greater than zero**, correct the quantity.',
          capture: [
            { fill: 'Delivery note 4471', label: 'Notes' },
            { click: 'Save', role: 'button', exact: true },
            { waitFor: 'Stock updated' },
          ],
        },
        {
          title: 'Check the new balance',
          detail:
            'The **On hand** column now includes the delivery. On the **Transactions** tab, newest first, the delivery shows as **receipt** with a plus sign, the quantity in single units, the batch, the expiry and the new **Balance**.',
          shot: true,
          highlight: 'Balance',
          capture: [{ click: 'Transactions', role: 'button' }],
        },
      ],
      tips: [
        'Count the boxes before you type: 10 boxes of 100 tablets is 10 with BOX selected, or 1,000 with PCS selected.',
        'Receive stock on the day it arrives, so the Low stock list and the shelf agree.',
      ],
    },
    {
      slug: 'correct-or-dispose',
      title: 'Correct a count or remove expired stock',
      goal: 'Fix the balance after a stock count, or take expired and damaged items off the books, with the reason recorded.',
      roles: STOCK_STAFF,
      minutes: 3,
      captureAs: 'pharmacist',
      captureStart: '/inventory',
      steps: [
        {
          title: 'Count the shelf first',
          detail:
            'Count what is physically in the store. Compare it with **Available** for that store on the **Stock levels** tab. You only record the difference.',
        },
        {
          title: "Open the item's stock panel",
          detail:
            'Search for the item on the **Items** tab and click **Add / adjust stock**. Pick the store you counted in **Store**; **On hand now** shows what the system expects there.',
          shot: true,
          highlight: 'On hand now',
          capture: [
            { fill: 'Paracetamol 500', placeholder: 'Search SKU / name' },
            { waitFor: 'Showing 1–1 of 1' },
            { click: 'Add / adjust stock', role: 'button' },
            { waitFor: 'Counted in' },
            { choose: 'Main pharmacy', label: 'Store' },
            { waitFor: 'On hand now' },
          ],
        },
        {
          title: 'Choose a count correction',
          detail:
            'Open **Action** and choose **Count correction (add)** when you found more than the system shows, or **Count correction (remove)** when you found less. The batch and expiry boxes only appear when you add stock.',
          shot: true,
          highlight: 'Count correction (remove)',
          capture: [{ choose: 'Count correction (remove)', label: 'Action' }, { press: 'Tab' }],
        },
        {
          title: 'Choose Dispose for spoilt stock',
          detail:
            'For expired, broken or spoilt stock, choose **Dispose (expired / damaged)** instead. Take the items off the shelf first, so the count and the shelf agree.',
          shot: true,
          highlight: 'Dispose (expired / damaged)',
          capture: [{ choose: 'Dispose (expired / damaged)', label: 'Action' }, { press: 'Tab' }],
        },
        {
          title: 'Enter the difference, not the total',
          detail:
            'Type only the difference in **Quantity**: if the system shows 500 and you counted 480, remove 20. Check **Counted in**, then read **After this change**; it should match your count. You cannot remove more than is on hand: the line turns red and says **not enough stock**.',
        },
        {
          title: 'Write the reason and save',
          detail:
            'Write why in **Notes**, for example "Stock count, 30 June" or "Expired, batch 2304", and click **Save**. On the **Transactions** tab the movement shows in red with a minus sign, next to the new **Balance**.',
        },
      ],
      tips: [
        'Count when the store is quiet, and correct one store at a time.',
        'Movements cannot be edited or deleted. If you make a mistake, record the opposite correction with a note.',
      ],
    },
    {
      slug: 'low-stock-and-expiry',
      title: 'Act on low stock and expiry dates',
      goal: 'Spot items that need reordering and batches that have expired, before a patient goes without.',
      roles: STOCK_STAFF,
      minutes: 3,
      captureAs: 'pharmacist',
      captureStart: '/inventory',
      steps: [
        {
          title: 'Watch for low-stock notifications',
          detail:
            'When a movement brings an item down to its reorder level, the bell in the top bar gets a notification titled **Low stock:** and the item name, or **Out of stock:** when none is left. Pharmacists get them for medicines, lab staff for reagents, and administrators for everything. Click the notification to open **Inventory**.',
        },
        {
          title: 'Open the Low stock tab',
          detail:
            'Click **Low stock**. Each row is an item in one store that is at or below its **Reorder at** level, with **On hand** shown in red. **No low-stock alerts** means every store is above its levels.',
          shot: true,
          highlight: 'Low stock',
          capture: [{ click: 'Low stock', role: 'button' }],
        },
        {
          title: 'Restock straight from the list',
          detail:
            'Click **Restock** on a row. The stock panel opens on that store and item with **Receive stock (add)** selected. Then record the delivery as in the lesson **Receive a delivery into a store**.',
          shot: true,
          highlight: 'Receive stock (add)',
          capture: [{ click: 'Restock', role: 'button' }, { waitFor: 'On hand now' }],
        },
        {
          title: 'Check expiry dates',
          detail:
            'Close the panel and click **Transactions**. Each movement shows its **Batch** and **Expiry**. An expiry date that has already passed is shown in bold red.',
          shot: true,
          highlight: 'Expiry',
          capture: [{ press: 'Escape' }, { click: 'Transactions', role: 'button' }],
        },
        {
          title: 'Remove expired batches',
          detail:
            'Take the expired packs off the shelf, then record them with **Add / adjust stock** and **Dispose (expired / damaged)**, giving the batch number in **Notes**.',
        },
        {
          title: 'Keep reorder levels realistic',
          detail:
            "An administrator sets each item's level in **Reorder / min level**. Set it to about what you use between two deliveries, so the warning comes in time to order.",
        },
      ],
      tips: [
        'Check the Low stock tab at the start of each shift. A notification is sent only at the moment an item drops to its level.',
        'Expiry dates are only as good as what is typed at delivery, so always fill them in.',
      ],
    },
    {
      slug: 'add-item',
      title: 'Add a new item with its pack size',
      goal: 'Set up a medicine, reagent or supply so it can be stocked and counted correctly and, for medicines, prescribed and billed.',
      roles: [ADMIN],
      minutes: 5,
      video: true,
      captureAs: 'admin',
      captureStart: '/inventory',
      steps: [
        {
          title: 'Click New item',
          detail:
            'On the **Items** tab, click **New item** at the top right. The **New inventory item** panel opens on the right. Only administrators see this button.',
          shot: true,
          highlight: 'New inventory item',
          capture: [{ click: 'New item', role: 'button' }, { waitFor: 'New inventory item' }],
        },
        {
          title: 'Enter the code and type',
          detail:
            'Type a short, unique code in **SKU**, for example MED-AMX250C; it is saved in capitals. Then choose the **Type**: medication, consumable, reagent, equipment or other.',
          capture: [
            { fill: 'MED-AMX250C', placeholder: 'MED-001' },
            { choose: 'medication', label: 'Type' },
          ],
        },
        {
          title: 'Fill in the medicine details',
          detail:
            'For medicines a **Medication details** box appears. Fill in the **Generic name**, **Strength** and **Dosage form**. Tick **Controlled substance (extra dispensing safeguards)** for drugs such as morphine and pethidine.',
          shot: true,
          highlight: 'Controlled substance (extra dispensing safeguards)',
          capture: [
            { fill: 'Amoxicillin', placeholder: 'e.g. Paracetamol' },
            { fill: '250 mg', placeholder: 'e.g. 500 mg' },
            { fill: 'Capsule', placeholder: 'tablet, syrup, injection…' },
          ],
        },
        {
          title: 'Set how it is counted and bought',
          detail:
            '**Dispensing unit** is what you count and give out: PCS for tablets and capsules. **Pack type** is how you buy it, such as BOX. The box named after both, such as **PCS per BOX**, takes the number of units in one pack, and the note under it shows how deliveries will be converted.',
          shot: true,
          highlight: 'PCS per BOX',
          capture: [
            { choose: 'PCS', label: 'Dispensing unit (what is counted, e.g. PCS = tablets)' },
            { choose: 'BOX', label: 'Pack type (how it is bought)' },
          ],
        },
        {
          title: 'Type the name, pack size and price',
          detail:
            'Type the **Name** the way staff will search for it: medicine, strength and form, such as Amoxicillin 250 mg Capsule. Type the units per pack, for example 100. **Unit price** is the price of one dispensing unit, such as one capsule; medicines are billed at this price when prescribed. **Reorder / min level** is the number of units at which the low-stock warning appears.',
          capture: [
            { fill: 'Amoxicillin 250 mg Capsule', label: 'Name' },
            { fill: '100', label: 'PCS per BOX' },
            { fill: '200', label: 'Unit price' },
            { fill: '300', label: 'Reorder / min level' },
          ],
        },
        {
          title: 'Add opening stock if you have it',
          detail:
            'Under **Opening stock (optional)**, pick the **Store**, type the **Quantity**, choose single units or packs in **Counted in**, and add the **Batch number** and **Expiry date**. Leave it empty to receive stock later.',
        },
        {
          title: 'Create the item',
          detail:
            'Keep **Active** ticked and click **Create item**. You see **Item created** and the item appears in the list. If you see **SKU and name are required**, fill both in. To stop using an item later, click **Edit** on its row and untick **Active**.',
          shot: true,
          highlight: 'Amoxicillin 250 mg Capsule',
          capture: [
            { click: 'Create item', role: 'button' },
            { waitFor: 'Item created' },
            { fill: 'Amoxicillin 250', placeholder: 'Search SKU / name' },
            { waitFor: 'Showing 1–1 of 1' },
          ],
        },
      ],
      tips: [
        'Doctors can prescribe only active medicines and pick them by name, so keep names clear and consistent.',
        'Stock is stored in dispensing units. Changing the pack size later only changes how future deliveries are converted and how packs are shown.',
      ],
    },
    {
      slug: 'manage-stores',
      title: 'Add a store and link it to a department',
      goal: 'Create a store for each place that keeps stock, so deliveries and dispensing come from the right shelf.',
      roles: [ADMIN],
      minutes: 3,
      captureAs: 'admin',
      captureStart: '/inventory',
      steps: [
        {
          title: 'Open the Stores tab',
          detail:
            'Click **Stores**. The list shows each store with its **Type**, **Department** and **Status**. Administrators also see a form above the list for adding a store.',
          shot: true,
          highlight: 'Store name',
          capture: [{ click: 'Stores', role: 'button' }, { waitFor: 'Add store' }],
        },
        {
          title: 'Name the store',
          detail:
            'Type a clear name in **Store name**, for example Ward store. Use the name staff already use for that room or cupboard.',
          capture: [{ fill: 'Ward store', placeholder: 'Main Pharmacy' }],
        },
        {
          title: 'Choose the type and department',
          detail:
            'Pick a **Type**: **DEPARTMENT** for a store that belongs to one department, or **GENERAL** for a central store. Then choose the **Department** that uses it. The pharmacy dispenses from the store linked to main pharmacy, and lab staff only see stores linked to the main laboratory.',
          shot: true,
          highlight: 'Add store',
          capture: [
            { choose: 'DEPARTMENT', label: 'Type' },
            { choose: 'inpatient ward', label: 'Department (pharmacy dispenses from main pharmacy)' },
          ],
        },
        {
          title: 'Click Add store',
          detail:
            'Click **Add store**. You see **Store created** and the store appears in the list as **active**. It is now offered in the **Store** box whenever stock is received or corrected.',
          shot: true,
          highlight: 'Ward store',
          capture: [{ click: 'Add store', role: 'button' }, { waitFor: 'Store created' }],
        },
        {
          title: 'Deactivate a store you stop using',
          detail:
            "Click **Deactivate** on the store's row. It is no longer offered for new movements, but its history stays. Click **Activate** to use it again.",
        },
      ],
      tips: [
        'Create stores before receiving stock: every delivery goes into a store.',
        'Keep one store per room or cupboard, so a stock count compares one shelf with one list.',
      ],
    },
  ],
  faqs: [
    {
      question: 'Why is stock shown in both PCS and BOX?',
      answer:
        'Stock is always counted in the dispensing unit, such as tablets (PCS). For items bought in packs, the screen adds whole packs and loose units in brackets, for example 250 PCS (2 BOX + 50 PCS), to make shelf checks easier.',
    },
    {
      question: 'I received stock into the wrong store. How do I fix it?',
      answer:
        'Movements cannot be edited or deleted. Record a Count correction (remove) in the wrong store with a note, then receive the same quantity into the right store.',
    },
    {
      question: "Why can't I see the New item button?",
      answer:
        'Only administrators add, edit and delete items and stores. Pharmacists and lab staff receive stock, correct counts and record disposals.',
    },
    {
      question: 'Does dispensing take stock off automatically?',
      answer:
        'Yes. When the pharmacy dispenses a prescription, the quantity comes out of the pharmacy store and shows on the Transactions tab as an issue.',
    },
    {
      question: 'Who gets low-stock notifications?',
      answer:
        'Administrators for every item, pharmacists for medicines and lab staff for reagents. A notification is sent when a movement takes an item down to its reorder level; the Low stock tab always shows the full list.',
    },
    {
      question: 'Why does a lab technician see fewer items?',
      answer:
        'Lab staff see only reagents and consumables, in stores linked to the main laboratory, so their lists stay short and relevant.',
    },
  ],
};

export default guide;
