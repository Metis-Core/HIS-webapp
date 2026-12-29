# Suubi HIS staff guide

One page per role. Everything below is how the system behaves after Sprints 1 to 8.

## Everyone

- **Messages.** The Messages link in the side bar lets you talk to any colleague. Use **New** to find someone. **New** also lists teams (Reception, Nurses, Doctors, Laboratory, Pharmacy, Accounts, Administration): a message to a team reaches everyone on duty in it, and anyone there can read it and reply to the team or privately to the sender. Doctors and nurses also have **Message Laboratory** or **Message Pharmacy** on the lab, imaging and prescription tabs, and **Message a team about this visit** on the visit page, which links the message to the patient. A badge shows unread messages, and the person you write to also gets a notification that opens the conversation. On a patient's visit page, **Message Dr ... about this patient** starts a message linked to that visit.
- **While you were away.** When you sign in with anything unread, a panel opens by itself, once per sign-in (after the welcome tour for new staff). Reloading the page does not open it again. The bell opens it at any time.
  - **Needs your attention** lists critical and high-priority items first, marked Critical or High. **Open** takes you to the patient or page and marks it read; **Got it** marks it read without leaving.
  - **Messages** lists conversations with unread messages. Click one to open it.
  - **Updates** groups everything else by area (lab, billing and so on), with the latest item and how many there are. Clicking a row opens the latest item and marks that area's updates read. Urgent items stay until you deal with them.
  - **Mark all as read** clears notifications (not messages). **See all notifications** opens the full list.
- **Reminders.** While urgent items are unread, a reminder such as "2 urgent items still need you" appears every 15 minutes with a **Review** button. It stays until you close it and goes away once nothing urgent is left.
- **Counts.** The bell shows how many notifications are unread; it turns red while something urgent is unread. Side bar items show a count of what is waiting there (a dot when the side bar is collapsed). Opening the page a notification is about marks it read, and reading a conversation clears its message notifications.
- **Your status.** The chip in the top bar shows Available, Busy, On leave or Out of office. Click it to change.
  - Busy needs a length of time: 30 minutes, 1 hour, 2 hours or the rest of the day. You return to Available by yourself when it ends.
  - Leave and Out of office take a first and last day. Plan them ahead; you return automatically after the last day. Leave the last day empty to stay away until you mark yourself available.
  - "End now" or "Cancel" on a planned period undoes it.
- **Passwords.** A new password needs at least 12 characters, an upper-case letter, a lower-case letter, a number and a symbol or space (so a phrase like blue-River-lamp-42 works). It can't have a run of 3 identical characters, a sequence such as abcd, 4321 or qwerty, or your username, email or name, and common passwords or ones found in data breaches are refused. The rules tick green as you type, and a final check is made when you save. The eye at the right of every password box shows or hides what you typed. A new password must differ from the current or temporary one, and changing it signs you out everywhere else. Existing passwords keep working until they are next changed.
  - **Forgot password?** on the sign-in page asks your administrators to reset it. They give you a temporary password.
  - A temporary password (a new account, or after a reset) must be replaced: **Choose a new password** opens as soon as you sign in, before anything else, and **Save and continue** takes you on.
- **Pop-up alerts.** **Settings** → **Preferences** → **Pop-up alerts** chooses which kinds of notification pop up on screen: Lab, Prescriptions, Patients and queue, Messages and system. Everything still lands in the bell and the While you were away panel, and critical alerts always pop up.
- **Lists.** Every list is paged with Previous and Next, newest first.
- **Learning centre.** A step-by-step guide for every part of the system, with screenshots and short screen recordings, on its own screen. Open it from **Learning centre** in the side bar, the **?** button or the Dashboard.
  - The top bar has the lesson search (results appear as you type; Enter opens the first), your progress such as "4 of 46 lessons", **Back to work** and your account menu. **Back to work** returns to the page you came from, with the same page number and filters.
  - The left column has **Your path** (the guides for your role in the order to learn them, with done counts), **All modules** and, on a guide page, its lessons with ticks and **Common questions**. On phones and tablets, ☰ opens it.
  - Click **Mark as done** on a lesson to track your progress. Each guide ends with **Next on your path**. Your progress is kept on this computer only.
- **Getting started on the Dashboard.** The panel at the top of your Dashboard shows your path, lessons done and minutes to go, **Continue** for the next lesson, **Replay welcome tour** and **Open the Learning centre**. **Hide** puts it away (with Undo); bring it back with **Show Getting started on my dashboard** on the Learning centre home. When you finish your path it shrinks to "You've finished your path".
- **New here?** Under the sign-in form, **New here? How to get started** explains the first day: getting an account, signing in, choosing your own password and finding your way. **Sign in, then open the Learning centre** takes you straight there after you sign in.
- **Help on every screen.** The **?** button in the top bar opens the guide for the screen you are on.
- **Welcome tour.** The first time you sign in, a short tour shows where things are for your role. **Skip tour** closes it, and it does not come back by itself. Open it again from the Learning centre with **Replay welcome tour**.

## Reception

1. Search the patient (name, MRN, phone or national ID). The selected patient shows in the box.
2. **Check in**, then choose what the patient came for (see Checking a patient in below).
3. Emergency arrivals: choose Emergency. They are red until triage says otherwise and sit at the top of every queue.
4. Billing: open **Billing**, find the invoice by the patient's name (first, last or both), MRN or invoice number, and record the payment. Mobile money, card and insurance need a reference. Print the PDF receipt from the same drawer.
5. A patient waiting for a doctor can be moved: open the visit, **Change doctor**, pick a doctor who is available and give a reason.
6. **Queue** in the side bar shows every open visit and where each patient is. Doctors and nurses have it too; administrators find it under **Dashboard** → **Queue**. Only reception and administrators can remove a patient from a stage.
7. A patient's **Visits** tab lists every visit, newest first, with what it was for, its status, the doctor and the departments visited. Click a visit to see its care pathway. **Appointments** lists only the visits checked in as appointments. Pharmacists, lab technicians and accountants can read patient records but not add or edit them.

## Checking a patient in

**Check in** always opens one screen, whatever the patient came for. Choose one or more reasons:

- **See a doctor**: the consultation fee is billed. The doctor is chosen by the system unless the patient asked for one by name (see below).
- **Lab tests**: pick the tests. They are billed now and the patient goes to the lab.
- **Procedure or imaging**: pick from the catalogue (a dressing, an injection, an X-ray). It is billed at its price and the patient goes to that department. A patient who came only for a procedure is not sent to a doctor.
- **Antenatal visit**, **Giving birth**, **Postnatal visit** or **Immunization**: one of these at a time. Each is billed from its service in **Services**. Antenatal visits and routine immunization are free (shown as **Free**); giving birth carries a fee.
- **Triage first** is on by default and stays on for emergencies. Turn it off only when the patient does not need vitals checked, for example an immunization or a lab-only visit.
- **Specific doctor**: only if the patient asks for a doctor by name. Doctors on leave or out of office are not listed, and a busy doctor is marked, for example "(busy until 14:00)", so the patient can choose to wait. That doctor gets a notification straight away. If the doctor becomes unavailable, another doctor is given the patient and you are told.
- A visit with only free services needs no payment. The fees are the services with codes CONSULTATION, ANTENATAL_VISIT, DELIVERY, POSTNATAL_VISIT and IMMUNIZATION in **Services**.
- The table on the screen shows what is billed now; a price marked **Not set** needs an admin to add it in **Services**.

## Checking a patient in: one visit at a time

A patient can have only one open visit. While a visit is still in a queue, or the patient is admitted and not yet discharged, **Check in** shows a warning with a link to the open visit and cannot be confirmed. Add tests or services from that visit instead. A patient who is still in the ward must be discharged first.

## Nurse (antenatal, birth and immunization)

The **Mother & child** page in the side bar lists who is waiting for this clinic and has a register for each kind of record: antenatal, births, postnatal and immunization. Search by patient name or MRN, filter by date, and click a row to see the full record. Records are added from the patient's visit page. Open the patient from the queue. For these visits the page shows **Antenatal, birth and immunization** with one button per form. Fields outside the normal range are flagged on the saved record. **Skip** on the waiting list asks you to confirm before the patient leaves the list.

**Correcting a record.** The person who recorded it, or an administrator, can open it from its register or the visit page and click **Edit record**. Change the values, type the **Reason for the change** and click **Save**. The record shows **Amended**, and **Changes** lists who changed what, when and why, with the earlier values kept. Changing a private vaccine updates its charge on the visit unless that charge is already paid.

- **Antenatal visit**: contact number (1 to 8 or more), gestation, blood pressure, fetal heart rate and presentation, swelling and pallor, haemoglobin, urine protein, HIV, syphilis and malaria tests, malaria prevention (IPTp), iron and folic acid, Td, mosquito net, deworming, danger signs and risk status.
- **Delivery**: time, gestation, place and mode of delivery, third stage, blood loss, tears, complications, and for the baby outcome, sex, weight, Apgar, resuscitation and whether the birth doses were given.
- **Postnatal visit**: mother's blood pressure, temperature, uterus, lochia, wound and breasts; baby's weight, cord, feeding and jaundice; danger signs and family planning.
- **Immunization**: pick the vaccine. The usual route and site fill in and the dose list narrows to the doses that exist. Add the batch number and expiry date and any reaction. The vaccines are the national schedule (BCG, hepatitis B birth dose, polio, DPT-HepB-Hib, PCV, rotavirus, IPV, malaria R21, measles-rubella, yellow fever, HPV, Td), which are free, and private vaccines (typhoid, hepatitis A and B, influenza, rabies, meningococcal, varicella), which are billed from Services.
- Check the schedule against the Ministry of Health poster your facility uses; the doses and ages are in the vaccine list the API serves.

## Nurse (triage)

1. **Waiting queue** lists patients ready for triage. Start triage, record vitals and acuity, save. Acuity has no default: choose it, or the form says "Choose the acuity".
2. Saving finishes the triage stage: the patient leaves your list and is given to the available doctor with the fewest patients waiting.
3. Triage can only recommend a consultation. Only doctors send patients to the lab, radiology, pharmacy or surgery.

## Doctor

1. **Consultations → Waiting** lists only patients still waiting to be seen; once you start, the patient moves to **All** with the consultation in progress. It shows your patients once triage is done: those assigned to you, plus any patient nobody was free to take. You are told about a patient who asked for you straight away, in the bell.
2. Open the patient. You cannot open a consultation for a patient assigned to a colleague; ask reception to move the patient. **New consultation** also works for a patient who is not on your list: it joins their open visit, or opens a walk-in visit (and bills the consultation fee) if they have none. The form tells you which before you create it.
3. Examination and assessment is one field. Pick diagnoses from the ICD list.
4. Everything ordered is billed as it is ordered: the consultation fee (at check-in, or the moment you open the consultation if it was missed), lab tests, imaging and procedures, prescribed medicines and the admission fee. Cancelling an order or prescription removes its charge while it is unpaid. Order from the tabs: **Lab**, **Imaging & procedures** (pick from the catalogue; the price is billed automatically), **Prescriptions**. Lab results show only after the lab verifies them.
5. **Sign** the encounter to send the patient on (lab, radiology, pharmacy, admit). Signed encounters are locked; add an addendum for changes.
6. **Cancel consultation** in the bottom bar cancels only the consultation, with an optional reason, for one opened by mistake. The patient goes back to the waiting list.
7. Nurses can read consultations and **Call** patients in for you, but only the doctor (or an administrator) can change, sign or cancel a consultation.
8. Going away? Set your status. Patients waiting for you are shared out to the other doctors straight away.

## Wards and admission

1. The doctor admits a patient when signing the encounter: tick **Admit patient to a ward**, give the ward and the reason, then sign. Only a doctor can admit.
2. Signing saves the admission, turns the patient into an inpatient and queues them at the ward first. The rest of the plan (lab, pharmacy and so on) follows after the ward.
3. The **Admission fee** (service code ADMISSION_FEE) is billed at that moment.
4. Bed days are not automatic yet. Billing adds **Ward bed, general (per day)** or **Ward bed, private (per day)** from the service list, with the number of days as the quantity.
5. A patient cannot be admitted twice for the same visit.
6. **Discharge.** A doctor opens the visit and chooses **Discharge patient** on the Admission card, with an optional note. The patient returns to outpatient and can start a new visit.
7. Not built yet: ward and bed lists, ward rounds and nursing notes, and automatic bed-day billing at discharge. Add the bed days in Billing before discharging.

## Laboratory

1. **Lab → Waiting**: call, mark the sample collected, enter results, verify. Each test card has **Mark sample collected**, **Start processing** and **Cancel test** above the result form; saving a result also records the sample as collected if you forgot. Abnormal and critical values are flagged from the age and sex of the patient.
2. Results are released to the doctor only after verification. Amendments keep a trail.
3. **Imaging & procedures** lists radiology and procedure orders: schedule, start, then fill in the findings from the test's template. For imaging also write the impression and classify the result as normal, abnormal or critical (the form suggests one from the flagged findings). Completed reports can be printed.

## Pharmacy

**Dispense** (from the waiting queue or **Pending**) opens a panel: the store starts on Main pharmacy, and **Give now** starts at what is still due for each medicine. Lower it to give part, or type 0 to leave a medicine for later; **In stock** warns when the store can't cover it.

- A part-given prescription shows **Partly dispensed**, and each medicine shows, for example, "10 of 15 given". **Dispense the rest** gives the rest later.
- **Won't be given** closes what is still due with a reason. If unpaid, that part comes off the bill; medicine already given stays on it, also when a doctor cancels the prescription.
- A patient leaves the pharmacy queue when every prescription on the visit is finished (given in full or closed), or when you click **Complete**.
- Only pharmacists and administrators see **Dispense** and **Won't be given** and work the pharmacy queue; only doctors and administrators can cancel a prescription.

**Inventory**: the **Store** filter shows one store's stock. **Restock** and **Add / adjust** open the stock panel on that row's store and item; opened from elsewhere, it starts on the store in the filter or asks you to choose one.

## Accounts

- **Invoices** are itemised by department. Paying is done by recording payments; a charge becomes paid only when the invoice is fully paid.
- **Adjust** an unpaid line when a patient asks for a lower price: enter the new unit price and the reason. A service, lab test, imaging or procedure cannot go below its lowest price in **Services**, and cannot be discounted at all if no lowest price is set. Medicines and items entered by hand can be set to any price. Prices can always be raised. The invoice and its PDF show the original price, the reason and who changed it.
- **Void** a wrong payment with a reason. It stays in the ledger marked void.
- **Day close-out**: at the end of the day, check the totals by method, count the cash drawer, close the day. A closed day cannot take new payments or voids. Only an administrator can reopen it.

## Administrators and managers

- **Users → Availability** opens on **Calendar**: one row per staff member, with each day coloured by status (Available, Busy, On leave, Out of office). **Week** shows each status with its icon and name; **Month** shows the icon, and pointing at a day shows the details. **Day** shows the hours, and **List** lists every period. Move with **Earlier**, **Today** and **Later**, or pick a date. The **Staff**, **Role** and **Department** column headers have filters like a spreadsheet: tick the people, roles or departments to show. **Status** in the toolbar shows only people with that status in the dates on screen. Accounts that have not signed in yet or are suspended are hidden until you tick **Include accounts that aren't active**, and then show as Not working. Click a day in someone's row to plan leave or time out of office for them, starting that day. **Right now** shows who is around at this moment and lets you change anyone's status.
- Suspending or deleting a doctor moves their waiting patients to other doctors immediately.
- **Users**: a password you set when adding someone, or later in **New password**, is temporary: the person must choose their own when they next sign in, and the account shows Pending reset until then. When someone clicks **Forgot password?**, every administrator gets a **Password reset requested** notification that opens that person's account. You can edit your own account in Users, but your own Role and Status are locked.
- **Services** is the price list for everything the facility bills: general services, lab tests, imaging and procedures. Filter by type, category and status, or search by name or code. Administrators add and edit general services there, and set the price and **lowest price** of any item (typing a maximum discount % fills in the lowest price). Leave the lowest price blank to keep a price fixed.
- **Imaging & procedures → Catalogue** and **Lab → Tests catalogue** are where you add lab tests, imaging and procedures and set them up: patient preparation, sample type and the result template. Only active entries appear in the doctor's picker.
- **Management** shows visits, money received and owed, waiting times by department, clinical activity, the live queue and each doctor's workload.
- Settings that need a decision are environment variables on the API: `PASSWORD_MIN_LENGTH` (12 to 32, default 12), `ATTACHMENTS_DIR`, `CORS_ORIGINS`, `TRUST_PROXY`.

## Staging check list

1. Register two patients, check both in, triage both. Each goes to a different available doctor.
2. Put one doctor on leave. Their waiting patients move.
3. Doctor orders a lab test, an X-ray and a prescription. Each shows in its queue without refreshing.
4. Lab verifies results; doctor sees them; radiology completes with findings.
5. Pharmacy dispenses; the patient leaves the queue.
6. Reception records a part payment by cash and the rest by mobile money; print the receipt.
7. Accounts voids one payment, records it again, closes the day, tries a payment on the closed day (refused), administrator reopens.
8. Management page shows the same numbers.
