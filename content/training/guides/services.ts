import { UserRoleEnum } from '@/enum/user.enum';
import type { TrainingGuide } from '../types';

const { ADMIN, RECEPTIONIST, ACCOUNTANT } = UserRoleEnum;

const SEARCH = 'Name, code or abbreviation';

const guide: TrainingGuide = {
  slug: 'services',
  tagline: 'One price list for everything you bill, with limits on discounts.',
  summary:
    'Services brings general services, lab tests, imaging and procedures into one searchable price list, so front-office staff can quote any price in seconds. Administrators set each price and the lowest price billing may go down to, so discounts stay within what management approved. Changes apply to new charges straight away.',
  highlights: [
    'Every billable item in one list: services, lab tests, imaging and procedures.',
    'Filter by type, category and status, or search by name, code or abbreviation.',
    'A lowest price on each item caps the discount billing staff can give.',
    'Set a discount as an amount or a percentage; the other fills itself in.',
    'Read-only for reception and accounts, so only administrators change prices.',
  ],
  lessons: [
    {
      slug: 'find-a-price',
      title: 'Find a price to quote a patient',
      goal: 'Look up the current price, and any discount allowed, of a service, test, scan or procedure.',
      roles: [RECEPTIONIST, ACCOUNTANT, ADMIN],
      minutes: 3,
      video: true,
      captureAs: 'reception',
      captureStart: '/services',
      steps: [
        {
          title: 'Open Services',
          detail:
            'Click **Services** in the side bar. The cards count **General services**, **Lab tests**, **Imaging** and **Procedures**, and show the **Consultation fee** charged when a patient is checked in to see a doctor.',
          shot: true,
          highlight: 'Consultation fee',
          capture: [{ waitFor: 'Consultation fee' }],
        },
        {
          title: 'Pick a type and category',
          detail:
            'In the filter bar, click a **Type**: **All**, **Services**, **Lab**, **Imaging** or **Procedures**. For lab tests, imaging and procedures a **Category** box appears, with choices such as **Parasitology** or **X-ray**; pick one to narrow the list.',
          shot: true,
          highlight: 'Parasitology',
          capture: [{ click: 'Lab', role: 'radio' }, { choose: 'Parasitology', label: 'Category' }, { press: 'Tab' }],
        },
        {
          title: 'Search by name or code',
          detail:
            'Type in **Search**: part of the name, the code, or a lab abbreviation such as RDT. For example, type **malaria**. The list updates as you type.',
          shot: true,
          highlight: 'Malaria rapid diagnostic test',
          capture: [{ fill: 'malaria', placeholder: SEARCH }, { pause: 1000 }],
        },
        {
          title: 'Read the price and lowest price',
          detail:
            '**Price** is what is billed; **Free** means there is no charge. **Lowest price** is the least billing may charge after a discount, with the discount in brackets, such as **UGX 22,500 (−25%)**. **Fixed**, with a lock, means no discount is allowed.',
          shot: true,
          highlight: 'Lowest price',
        },
        {
          title: 'Filter by status',
          detail:
            'Under **Status**, **Any status** shows everything. Click **Active** to see only the items in use, or **Inactive** to see items that have been switched off.',
          capture: [{ click: 'Active', role: 'radio', exact: true }],
        },
        {
          title: 'Clear the filters',
          detail:
            'Click **All** under **Type** and empty the search box to see the whole list again. **Nothing on the price list matches these filters** means a filter is still on.',
        },
      ],
      tips: [
        'Reception and accounts can look up prices but not change them; ask an administrator to correct a price.',
        'Quote the Price. Any discount, down to the lowest price, is given later on the invoice with a reason.',
      ],
    },
    {
      slug: 'add-a-service',
      title: 'Add a general service with its price',
      goal: 'Put a new chargeable service on the price list, with its fee and the lowest price billing may discount it to.',
      roles: [ADMIN],
      minutes: 4,
      video: true,
      captureAs: 'admin',
      captureStart: '/services',
      steps: [
        {
          title: 'Click New service',
          detail:
            'At the top right of **Services**, click **New service**. The **Add service** panel opens on the right. Use it for general services only, such as a review visit or a medical report; lab tests, imaging and procedures have their own catalogues.',
          shot: true,
          highlight: 'Service name',
          capture: [{ click: 'New service', role: 'button' }, { waitFor: 'Service name' }],
        },
        {
          title: 'Name the service',
          detail:
            'Type the name patients and staff will recognise in **Service name**, for example Pre-employment medical examination. Search the list first so you do not add the same service twice.',
          capture: [{ fill: 'Pre-employment medical examination', label: 'Service name' }],
        },
        {
          title: 'Enter the fee',
          detail:
            'Type the price in shillings in **Fee (UGX)**, without commas, for example 50000. Enter 0 for a free service; it shows as **Free**.',
          capture: [{ fill: '50000', label: 'Fee (UGX)' }],
        },
        {
          title: 'Set the lowest price',
          detail:
            'Fill in either **Minimum price (UGX)** or **Max discount (%)**; the other fills in by itself. A fee of 50,000 with a minimum of 40,000 is a 20% maximum discount, and the note underneath says **Billing can lower it to UGX 40,000**. Leave both empty to keep the price fixed: **Billing cannot discount this price**.',
          shot: true,
          highlight: 'Max discount (%)',
          capture: [{ fill: '40000', placeholder: 'Blank = no discount' }],
        },
        {
          title: 'Leave System code empty',
          detail:
            '**System code (optional)** is only for the few services the system bills by itself, such as CONSULTATION for the check-in fee. Ordinary services do not need one. Add a **Description** if it helps, and keep the **Active** switch on.',
          capture: [{ fill: 'For work and school forms', label: 'Description' }],
        },
        {
          title: 'Click Add service',
          detail:
            "Click **Add service**. You see **Service created** and the service appears in the list with its **Lowest price**. If a box turns red, read the message under it, for example **Can't be above the price** under the minimum.",
          shot: true,
          highlight: 'Pre-employment medical examination',
          capture: [
            { click: 'Add service', role: 'button' },
            { waitFor: 'Service created' },
            { fill: 'Pre-employment', placeholder: SEARCH },
            { pause: 1000 },
          ],
        },
      ],
      tips: [
        'A new price applies to charges made from now on; lines already on an invoice keep their price.',
        'Use clear names: reception search the price list by name when they quote a patient.',
      ],
    },
    {
      slug: 'change-a-service',
      title: "Change a service's fee or lowest price",
      goal: 'Update what a general service costs, allow or stop discounts on it, or switch it off.',
      roles: [ADMIN],
      minutes: 3,
      captureAs: 'admin',
      captureStart: '/services',
      steps: [
        {
          title: 'Find the service',
          detail: 'Click **Services** under **Type**, then search for it, for example **Medical report**.',
          capture: [
            { click: 'Services', role: 'radio' },
            { fill: 'Medical report', placeholder: SEARCH },
            { waitFor: 'Showing 1–1 of 1' },
          ],
        },
        {
          title: 'Click Edit',
          detail: 'Click **Edit** on the row. The **Edit service** panel opens with the current values.',
          shot: true,
          highlight: 'Fee (UGX)',
          capture: [{ click: 'Edit', role: 'button', exact: true }, { waitFor: 'Edit service' }],
        },
        {
          title: 'Change the fee',
          detail:
            'Type the new amount in **Fee (UGX)**, for example 35000. Lines already on invoices keep the old price; new charges use the new one.',
          capture: [{ fill: '35000', label: 'Fee (UGX)' }],
        },
        {
          title: 'Allow or stop discounts',
          detail:
            'Type a **Minimum price (UGX)** or a **Max discount (%)** to allow discounts down to that level: 31,500 on a fee of 35,000 is 10% off. To stop discounts, empty both boxes; the note changes to **Billing cannot discount this price**.',
          shot: true,
          highlight: 'Minimum price (UGX)',
          capture: [{ fill: '31500', placeholder: 'Blank = no discount' }],
        },
        {
          title: 'Switch a service off',
          detail:
            'Turn off the **Active** switch to stop using a service but keep it on the list. Use **Delete** on the list only for a service added by mistake: it will no longer be billed or appear on the price list.',
        },
        {
          title: 'Save the changes',
          detail:
            'Click **Save changes**. You see **Service updated**, and the row shows the new **Price** and **Lowest price**.',
          shot: true,
          highlight: 'Medical report or certificate',
          capture: [{ click: 'Save changes', role: 'button' }, { waitFor: 'Service updated' }],
        },
      ],
      tips: [
        'Changing the service with the system code CONSULTATION changes the fee charged at every check-in from then on.',
        'Agree price changes with management before you save them; billing staff see the new price at once.',
      ],
    },
    {
      slug: 'price-tests-and-procedures',
      title: 'Set the price of a test, scan or procedure',
      goal: 'Change the price and lowest price of a lab test, imaging study or procedure without touching its clinical set-up.',
      roles: [ADMIN],
      minutes: 3,
      video: true,
      captureAs: 'admin',
      captureStart: '/services',
      steps: [
        {
          title: 'Filter to the right type',
          detail:
            'Under **Type**, click **Lab**, **Imaging** or **Procedures**, then search by name, code or abbreviation, for example **skull**. Items that are not general services have **Edit price** instead of **Edit**.',
          shot: true,
          highlight: 'Edit price',
          capture: [
            { click: 'Imaging', role: 'radio' },
            { fill: 'skull', placeholder: SEARCH },
            { waitFor: 'Showing 1–1 of 1' },
          ],
        },
        {
          title: 'Click Edit price',
          detail:
            'Click **Edit price**. A panel titled **Price ·** and the item name opens, showing its **Type**, **Category** and **Code**. Only the price can be changed here.',
          capture: [{ click: 'Edit price', role: 'button' }, { waitFor: 'Price (UGX)' }],
        },
        {
          title: 'Type the new price',
          detail:
            'Type the amount in **Price (UGX)**, in whole shillings. Leave it as it is if you only want to change the discount.',
        },
        {
          title: 'Set the maximum discount',
          detail:
            'Type a percentage in **Max discount (%)**, for example 10. **Minimum price (UGX)** fills in by itself: 10% off 50,000 is 45,000. You can also type the minimum and let the percentage fill in. Leave both empty to keep the price fixed.',
          shot: true,
          highlight: 'Minimum price (UGX)',
          capture: [{ fill: '10', placeholder: '0' }],
        },
        {
          title: 'Save the price',
          detail:
            'Click **Save price**. You see the item name and **price saved**, and the row shows the new **Lowest price**, such as **UGX 45,000 (−10%)**.',
          shot: true,
          highlight: 'X-ray, skull or sinuses',
          capture: [{ click: 'Save price', role: 'button' }, { waitFor: 'price saved' }],
        },
        {
          title: 'Change the set-up elsewhere',
          detail:
            'To rename a test, change its sample, preparation or result template, or switch it off, use **Lab**, **Tests catalogue**, or **Imaging & procedures**, **Catalogue**.',
        },
      ],
      tips: [
        'Tests, scans and procedures are billed at their price the moment a doctor orders them, so set prices before a new service starts.',
        'A new lowest price applies to orders made after you save; lines already on an invoice keep the rule they were billed with.',
      ],
    },
  ],
  faqs: [
    {
      question: 'What does Fixed mean in the Lowest price column?',
      answer:
        'No lowest price is set, so billing staff cannot give a discount on that item. They can still raise the price on an invoice, giving a reason.',
    },
    {
      question: 'How do Minimum price and Max discount work together?',
      answer:
        'They are two ways of saying the same thing. Type either one and the other is worked out from the price. For example, 10% off 50,000 gives a minimum of 45,000.',
    },
    {
      question: 'Does a new price change bills already made?',
      answer:
        'No. Each charge keeps the price and lowest price it was billed with. New charges use the new values straight away.',
    },
    {
      question: "Why can't I rename a lab test here?",
      answer:
        'Services only sets prices. Lab tests are set up under Lab, Tests catalogue, and imaging and procedures under Imaging & procedures, Catalogue.',
    },
    {
      question: 'The Consultation fee card says Not set. What now?',
      answer:
        'No active general service has the system code CONSULTATION. An administrator should edit the consultation service, or add one, with that code and a fee.',
    },
    {
      question: 'What are system codes for?',
      answer:
        'A few services are billed by the system itself: CONSULTATION at check-in, ANTENATAL_VISIT, DELIVERY, POSTNATAL_VISIT and IMMUNIZATION for mother and child visits, and ADMISSION_FEE when a patient is admitted. Leave the code empty for any other service.',
    },
  ],
};

export default guide;
