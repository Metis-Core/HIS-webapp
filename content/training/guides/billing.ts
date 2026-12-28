import { UserRoleEnum } from '@/enum/user.enum';
import type { TrainingGuide } from '../types';

const { ADMIN, RECEPTIONIST, ACCOUNTANT } = UserRoleEnum;

const CASHIERS = [RECEPTIONIST, ACCOUNTANT, ADMIN];
const FINANCE = [ACCOUNTANT, ADMIN];

const SEARCH = 'Search invoice no., patient name or MRN';

const guide: TrainingGuide = {
  slug: 'billing',
  tagline: 'Bill, take payment and close the day with every shilling traced.',
  summary:
    'Charges reach one itemised invoice per visit as care is ordered, grouped by department, so nobody re-types a bill. Payments by cash, mobile money, card or insurance get a receipt number and a printable PDF. Price changes and voids keep their reason, and each day closes against a counted cash drawer.',
  highlights: [
    'One invoice per visit, itemised by department and updated as care is ordered.',
    'Cash, mobile money, card and insurance, with references and receipt numbers.',
    'Discounts limited to the lowest price management approved, with the reason recorded.',
    'A daily close-out that compares expected and counted cash, then locks the day.',
    'Voided payments stay in the ledger, so nothing quietly disappears.',
  ],
  lessons: [
    {
      slug: 'find-an-invoice',
      title: "Find and read a patient's invoice",
      goal: 'Look up any invoice by name, MRN or invoice number, and see what was charged, what was paid and what is still owed.',
      roles: CASHIERS,
      minutes: 3,
      captureAs: 'reception',
      captureStart: '/billing',
      steps: [
        {
          title: 'Open Billing',
          detail:
            'Click **Billing** in the side bar. The cards show **Received today**, **Payments today**, **Unpaid invoices** and **Part paid**. The **Invoices** tab opens first, newest at the top.',
          shot: true,
          highlight: 'Unpaid invoices',
          capture: [{ waitFor: 'Received today' }],
        },
        {
          title: 'Search for the patient',
          detail: `Type in **${SEARCH}**. Use one name only, first or last, or the MRN or the invoice number: typing the full name finds nothing. For example, type **Atim**.`,
          capture: [{ fill: 'Atim', placeholder: SEARCH }, { waitFor: 'Showing 1–1 of 1' }],
        },
        {
          title: 'Choose Open, Paid or All',
          detail:
            'The switch next to the search starts on **Open**, which lists unpaid and part-paid invoices. Click **Paid** for settled invoices or **All** for everything. If an invoice seems missing, check this switch first.',
        },
        {
          title: 'Open the invoice',
          detail:
            "Click the invoice row. It opens on the right with the patient's name and MRN, a status pill (**Unpaid**, **Part paid** or **Paid**) and the charges grouped by department, such as **Consultation**, **Laboratory** and **Pharmacy**, each with its subtotal.",
          shot: true,
          highlight: 'PDF',
          capture: [{ click: 'Atim', role: 'row' }, { waitFor: 'Record payment' }],
        },
        {
          title: 'Read each line',
          detail:
            'Each line shows quantity × unit price = amount, or **Free**. A tag under a line means its price was changed: a percentage **off** the original price, or **Raised from** the original, followed by the reason and who changed it. Lines that are not paid yet have an **Adjust** link.',
          shot: true,
          highlight: 'Adjust',
        },
        {
          title: 'Check the totals',
          detail:
            'Under the charges, **Total** is the bill, **Paid** is what has been received (voided payments are not counted) and **Balance** is what is still owed.',
        },
        {
          title: 'Print the invoice',
          detail:
            'Click **PDF** at the top of the invoice to open a printable copy in a new tab. If nothing opens, allow pop-ups for this site in your browser.',
        },
      ],
      tips: [
        'You never type consultation, test, scan or medicine charges here: they reach the invoice as they are ordered.',
        'If a doctor cancels an order before it is paid, its charge disappears from the invoice.',
      ],
    },
    {
      slug: 'adjust-a-price',
      title: 'Adjust the price of an unpaid line',
      goal: 'Give an approved discount, or correct a price, on one line of an invoice, within the limits set on Services.',
      roles: CASHIERS,
      minutes: 4,
      video: true,
      captureAs: 'accountant',
      captureStart: '/billing',
      steps: [
        {
          title: 'Open the invoice',
          detail:
            'On the **Invoices** tab, search by first or last name, MRN or invoice number, and click the row. The invoice opens on the right.',
          capture: [
            { fill: 'Atim', placeholder: SEARCH },
            { waitFor: 'Showing 1–1 of 1' },
            { click: 'Atim', role: 'row' },
            { waitFor: 'Record payment' },
          ],
        },
        {
          title: 'Click Adjust on the line',
          detail:
            'Find the line and click **Adjust** beside its amount. **Adjust** only shows on lines that are not paid yet; once the invoice is fully paid, its prices are locked.',
          capture: [{ click: 'Adjust', role: 'button', nth: 0 }, { waitFor: 'Lowest allowed' }],
        },
        {
          title: 'Read the price limits',
          detail:
            'The box shows the **List price**, the **Lowest allowed** price and the **Quantity**. The line below tells you what is allowed: for example **Up to 25% off is approved**; **No discount is approved for this item; the price can only be raised**; or, for medicines and items typed in by hand, **Any price can be entered; give the reason below**.',
          shot: true,
          highlight: 'Lowest allowed',
        },
        {
          title: 'Type the new unit price',
          detail:
            "Type the price for one unit in **Unit price (UGX)**. Below the lowest allowed you see **Can't go below** and the amount, and **Save price** stays grey. A valid price shows the **New line total** and the discount in brackets.",
        },
        {
          title: 'Give the reason',
          detail:
            'Type why in **Reason**, for example "Approved hardship discount" or "Charged twice by mistake". A reason is required; it stays on the invoice for anyone who checks it later.',
          shot: true,
          highlight: 'Save price',
          capture: [{ fill: 'Approved hardship discount', placeholder: 'e.g. Approved hardship discount' }],
        },
        {
          title: 'Save the new price',
          detail:
            'Click **Save price**. You see **Price adjusted**. The line now shows the new amount with a tag such as **16.7% off 30,000**, the reason and your username, and the totals and balance update.',
          shot: true,
          highlight: 'Approved hardship discount',
          capture: [
            { fill: '25000', label: 'Unit price (UGX)' },
            { click: 'Save price', role: 'button' },
            { waitFor: 'Price adjusted' },
          ],
        },
        {
          title: 'Know what the PDF shows',
          detail:
            'Under each changed line, the invoice and receipt PDFs print the original price, who changed it, the date and the reason, for example "Discounted from 20,000 by demo.accountant on 12 Jun 2026: Student, cannot afford the full fee". A raised price says "Raised from".',
        },
      ],
      tips: [
        'A lowest price set on Services applies to charges billed after it is set, not to lines already on an invoice.',
        'A bill cannot be lowered below what has already been paid. An accountant must void a payment first.',
      ],
    },
    {
      slug: 'record-a-payment',
      title: 'Record a payment and print the receipt',
      goal: 'Take cash, mobile money, card or insurance against an invoice, in full or in part, and give the patient a receipt.',
      roles: CASHIERS,
      minutes: 4,
      video: true,
      captureAs: 'reception',
      captureStart: '/billing',
      steps: [
        {
          title: "Open the patient's invoice",
          detail:
            'On the **Invoices** tab, search by first or last name, MRN or invoice number, then click the row. Check that the name and MRN at the top match the patient in front of you, and read the **Balance**.',
          shot: true,
          highlight: 'Record payment',
          capture: [
            { fill: 'Atim', placeholder: SEARCH },
            { waitFor: 'Showing 1–1 of 1' },
            { click: 'Atim', role: 'row' },
            { waitFor: 'Record payment' },
          ],
        },
        {
          title: 'Choose how the patient is paying',
          detail:
            'Under **Record payment**, click a **Method**: **Cash**, **Mobile money**, **Card** or **Insurance**. Mobile money and card add a **Transaction reference** box; insurance adds **Claim reference**.',
          shot: true,
          highlight: 'Transaction reference',
          capture: [{ click: 'Mobile money', role: 'radio' }],
        },
        {
          title: 'Type the reference for non-cash payments',
          detail:
            "Copy the reference exactly: the transaction ID from the MTN or Airtel confirmation message, the number on the card slip, or the insurer's claim number. The payment cannot be saved without it. **Cash** needs no reference; in this example the patient pays cash.",
          capture: [{ click: 'Cash', role: 'radio' }],
        },
        {
          title: 'Check the amount',
          detail:
            '**Amount** starts at the full balance, which is also shown in its label. For a part payment, type what the patient actually paid, in whole shillings. It cannot be more than the balance.',
        },
        {
          title: 'Click Record payment',
          detail:
            'Click **Record payment**. You see **Payment recorded — receipt** and the receipt number, and the receipt opens in a new tab, ready to print. The payment appears under **Payments**, and **Paid** and **Balance** update. If you see **Today has already been closed out**, ask an administrator to reopen the day.',
          shot: true,
          highlight: 'Receipt',
          capture: [{ click: 'Record payment', role: 'button' }, { waitFor: 'Payment recorded' }],
        },
        {
          title: 'Reprint a receipt any time',
          detail:
            'Click **Receipt** next to a payment to open it again. If the receipt does not open, allow pop-ups for this site in your browser.',
        },
        {
          title: 'Take the rest later',
          detail:
            'A part-paid invoice shows **Part paid** and stays in the **Open** list. Record the next payment the same way; the invoice turns **Paid** when the balance reaches zero.',
        },
      ],
      tips: [
        'Count the money, or read the mobile money message, before you click Record payment. Only an accountant or administrator can void a payment.',
        'Quote the receipt number whenever a patient asks about a payment.',
      ],
    },
    {
      slug: 'void-a-payment',
      title: 'Void a payment recorded by mistake',
      goal: 'Cancel a duplicate or wrong payment so the balance is right again, while keeping a record of what happened.',
      roles: FINANCE,
      minutes: 3,
      captureAs: 'accountant',
      captureStart: '/billing',
      steps: [
        {
          title: 'Find the payment in the ledger',
          detail:
            "Click **Payments ledger**. It lists today's payments; change **From** and **To** for other days, or click a method to filter. Each row shows the **Receipt** number, the patient, the method and reference, who received it and the amount.",
          shot: true,
          highlight: 'Payments ledger',
          capture: [{ click: 'Payments ledger', role: 'button' }, { waitFor: 'Atim' }],
        },
        {
          title: "Open the payment's invoice",
          detail:
            'Click the payment row. Its invoice opens on the right, with every payment listed under **Payments**.',
          capture: [{ click: 'Atim', role: 'row' }, { waitFor: 'Invoice INV-' }],
        },
        {
          title: 'Click Void next to the payment',
          detail:
            'Find the wrong payment by its receipt number and click **Void**. Only accountants and administrators see **Void**, and it disappears once the day has been closed out.',
          shot: true,
          highlight: 'Void payment',
          capture: [{ click: 'Void', role: 'button', exact: true }, { waitFor: 'Voiding keeps the entry' }],
        },
        {
          title: 'Give the reason',
          detail:
            'Type a short **Reason**, for example "Recorded twice" or "Wrong patient". The message above it shows the amount that will go back on the invoice.',
          capture: [{ fill: 'Recorded by mistake', label: 'Reason' }],
        },
        {
          title: 'Click Void payment',
          detail:
            'Click **Void payment**, or **Keep payment** to back out. You see **Payment voided**. The payment stays in the list marked **voided**, with **Voided:** and your reason, and the balance goes back up.',
          shot: true,
          highlight: 'Voided:',
          capture: [{ click: 'Void payment', role: 'button' }, { waitFor: 'Payment voided' }],
        },
        {
          title: 'Record the correct payment',
          detail:
            'If the money was taken but recorded wrongly, for example with the wrong method or amount, record it again correctly so the receipts and the cash drawer match.',
        },
      ],
      tips: [
        'Void before the day is closed out. After close-out, an administrator must reopen the day first.',
        "Voided payments are left out of the day's totals and the Management figures, but they are never deleted.",
      ],
    },
    {
      slug: 'close-the-day',
      title: 'Close out the day',
      goal: "Check the day's takings by method, count the cash drawer and lock the day so its payments can no longer be changed.",
      roles: FINANCE,
      minutes: 5,
      video: true,
      captureAs: 'accountant',
      captureStart: '/billing',
      steps: [
        {
          title: 'Open Day close-out',
          detail:
            'Click the **Day close-out** tab, which only accountants and administrators see. **Business day** starts on today; pick an earlier date to close a day that was missed. The pill on the right says **Open** or **Closed out**.',
          shot: true,
          highlight: 'Business day',
          capture: [{ click: 'Day close-out', role: 'button' }, { waitFor: 'Business day' }],
        },
        {
          title: 'Check the totals by method',
          detail:
            "The boxes show the day's **Cash**, **Mobile money**, **Card** and **Insurance**, then the number of payments, the total received and how many were voided. The table below them shows what each cashier received.",
          shot: true,
          highlight: 'Mobile money',
        },
        {
          title: 'Count the cash drawer',
          detail:
            'Count the notes and coins in the drawer. Compare the total with **Cash expected in the drawer**, which is the cash recorded in the system for the day.',
        },
        {
          title: 'Enter the cash counted',
          detail:
            'Type the total in **Cash counted (optional)**. The line under it says **The drawer matches.**, or shows **Over by** or **Short by** and the difference. Recount before you close if it does not match.',
        },
        {
          title: 'Add a note if needed',
          detail:
            'Use **Notes (optional)** to explain any difference, for example "Short 500, cashier informed". The note is kept with the closed day.',
        },
        {
          title: 'Click Close out',
          detail:
            'Click the green **Close out** button at the bottom, which ends with the date. Check the date on the button is the day you mean to close.',
          shot: true,
          highlight: 'Close out',
        },
        {
          title: 'Confirm in the box',
          detail:
            'A box asks you to confirm and warns that payments for the day can no longer be voided. Click **Close out** to confirm, or **Cancel** to go back.',
          shot: true,
          highlight: 'Payments for the day can no longer be voided.',
          capture: [
            { click: 'Close out', role: 'button' },
            { waitFor: 'Payments for the day can no longer be voided.' },
          ],
        },
        {
          title: 'Check Closed days',
          detail:
            'You see the date and **closed out**. The day moves to **Closed days** with its payments, cash, any shortage or overage, and **Closed by** with your username. Once today is closed, no more payments can be taken today until an administrator reopens it.',
        },
      ],
      tips: [
        'Close the day only after the last patient has paid; payments taken after close-out are refused.',
        'Close every day, including quiet ones, so a missed day is easy to spot.',
      ],
    },
    {
      slug: 'reopen-a-day',
      title: 'Reopen a closed day',
      goal: 'Unlock a closed day so a late payment can be taken or a wrong one voided, then lock it again.',
      roles: [ADMIN],
      minutes: 2,
      captureAs: 'admin',
      captureStart: '/billing',
      steps: [
        {
          title: 'Open Day close-out',
          detail: 'In **Billing**, click the **Day close-out** tab. Only administrators can reopen a day.',
          capture: [
            { click: 'Day close-out', role: 'button' },
            { waitFor: 'Business day' },
            { click: 'Close out', role: 'button' },
            { waitFor: 'Payments for the day can no longer be voided.' },
            { click: 'Close out', role: 'button', exact: true },
            { waitFor: 'Closed by' },
          ],
        },
        {
          title: 'Find the day under Closed days',
          detail:
            'On the right, **Closed days** lists each closed day with its payments, its cash and **Closed by**. Find the day you need.',
          shot: true,
          highlight: 'Reopen',
        },
        {
          title: 'Click Reopen',
          detail:
            'Click **Reopen** beside the day. A box asks you to confirm and warns that its payments become editable again.',
          shot: true,
          highlight: 'Its payments become editable again.',
          capture: [
            { click: 'Reopen', role: 'button', exact: true, nth: 0 },
            { waitFor: 'Its payments become editable again.' },
          ],
        },
        {
          title: 'Confirm, fix, and close again',
          detail:
            'Click **Reopen** in the box. You see the date and **reopened**, and the close-out form is back. Take the late payment or void the wrong one, then ask the accountant to close the day again.',
          shot: true,
          highlight: 'Close out the day',
          capture: [{ press: 'Enter' }, { waitFor: 'reopened' }],
        },
      ],
      tips: ['Reopen only to correct a mistake, and close the day again straight away so the takings stay locked.'],
    },
  ],
  faqs: [
    {
      question: "Why can't I lower the price of a line?",
      answer:
        'That item has no lowest price on Services, so it can only be raised. An administrator can set a lowest price; it applies to charges billed after that, not to lines already on an invoice.',
    },
    {
      question: 'What reference do I enter for mobile money?',
      answer:
        'The transaction ID from the payment confirmation message. For card payments use the number on the card slip, and for insurance the claim reference. The payment cannot be saved without it.',
    },
    {
      question: 'Why is there no Record payment form on an invoice?',
      answer:
        "The balance is zero: the invoice is fully paid or nothing has been billed yet. If a payment is refused with 'Today has already been closed out', ask an administrator to reopen the day.",
    },
    {
      question: 'A payment was recorded twice. What should I do?',
      answer:
        'Ask an accountant or administrator to void the extra payment with a reason. Receptionists can record payments but not void them, and nobody can void a payment from a closed day until it is reopened.',
    },
    {
      question: 'Where do I print an invoice or a receipt?',
      answer:
        'Open the invoice and click PDF for the invoice, or Receipt next to a payment. A receipt also opens by itself after a payment is recorded. If nothing opens, allow pop-ups for this site.',
    },
    {
      question: 'What does Part paid mean?',
      answer:
        'Some money has been received but a balance remains. The invoice stays in the Open list until the balance reaches zero, and its lines can still be adjusted, though not below what has been paid.',
    },
  ],
};

export default guide;
