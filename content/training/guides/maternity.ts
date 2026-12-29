import { UserRoleEnum } from '@/enum/user.enum';
import type { CaptureAction, TrainingGuide } from '../types';

const { ADMIN, DOCTOR, NURSE } = UserRoleEnum;

/** The seeded antenatal patient is the first on the waiting list. */
const openFirstVisit: CaptureAction[] = [
  { click: 'Open visit', role: 'link', nth: 0 },
  { waitFor: 'Antenatal, birth and immunization' },
];

const guide: TrainingGuide = {
  slug: 'maternity',
  tagline: 'Antenatal, birth, postnatal and immunization care, recorded in one clinic.',
  summary:
    "Mother & child brings the antenatal clinic, births, postnatal checks and immunization into one place, with one waiting list for all of them. Nurses and midwives fill in structured forms based on the Uganda ANC card and the national immunization schedule, and the system flags danger signs and out-of-range values as soon as a record is saved. Searchable registers for each kind of record make it quick to find a mother's history or count the month's work.",
  highlights: [
    'One waiting list for antenatal, birth, postnatal and immunization visits.',
    'Antenatal form based on the WHO eight-contact model used on the Uganda ANC card.',
    'High blood pressure, abnormal fetal heart rate and danger signs flagged automatically.',
    'Vaccine picker fills in the usual route and site and shows the national schedule.',
    'National programme vaccines are free; private vaccines are billed automatically.',
  ],
  lessons: [
    {
      slug: 'waiting-list',
      title: 'Work the Mother & child waiting list',
      goal: "See which mothers and children are waiting, call the next one and open the patient's visit.",
      roles: [NURSE, DOCTOR],
      minutes: 2,
      captureAs: 'nurse',
      captureStart: '/maternity',
      steps: [
        {
          title: 'Open Mother & child',
          detail:
            'Click **Mother & child** in the side bar. The page opens on **Waiting**: everyone checked in for an antenatal visit, a birth, a postnatal visit or immunization. Each row shows the patient and MRN, the **Status** and the minutes waited.',
          shot: true,
          highlight: 'Waiting',
          capture: [{ waitFor: 'Aisha Nansubuga' }],
        },
        {
          title: 'Call the next patient',
          detail:
            'Patients are listed by priority, then by arrival, and a red or yellow tag marks an urgent patient. Click **Call** in the row of the patient you are ready for. You will see **Patient called**, and the status changes to **Called**.',
        },
        {
          title: "Open the patient's visit",
          detail:
            'Click **Open visit**. The visit page shows the patient on the left, the **Antenatal, birth and immunization** box with one button per form, and the **Care pathway** with every stage of the visit. All records are added here.',
          shot: true,
          highlight: 'Antenatal, birth and immunization',
          capture: openFirstVisit,
        },
        {
          title: 'Skip only when the patient has left',
          detail:
            'Click **Skip** only if the patient has gone home. You are asked to confirm, for example "Skip Aisha Nansubuga?". Click **Skip patient** and the patient leaves the list.',
        },
        {
          title: 'Complete the stage when you are done',
          detail:
            'After saving the records, go to **Care pathway** on the visit page and click **Mark complete** on the **Antenatal and immunization** stage, then **Mark complete** in the box that opens. The patient moves on to the next stage of the visit and leaves your list.',
        },
      ],
      tips: [
        'Records are always added on the visit page, so each one is linked to the right visit and any vaccine charge goes on the right bill.',
        'The list refreshes by itself every 15 seconds.',
      ],
    },
    {
      slug: 'antenatal-visit',
      title: 'Record an antenatal visit',
      goal: 'Record an antenatal contact on the ANC form and see danger signs flagged straight away.',
      roles: [NURSE, DOCTOR],
      minutes: 5,
      video: true,
      captureAs: 'nurse',
      captureStart: '/maternity',
      steps: [
        {
          title: "Open the mother's visit",
          detail:
            "On **Mother & child**, click **Open visit** in the mother's row. Find the **Antenatal, birth and immunization** box on the visit page.",
          capture: openFirstVisit,
        },
        {
          title: 'Click Antenatal visit',
          detail:
            "Click **Antenatal visit**. A panel opens with the mother's name and MRN, and the form in five sections: **Visit**, **Examination**, **Tests**, **Care given** and **Assessment**. **ANC contact number**, **Gestation**, both blood pressure readings and **Risk status** are required.",
          shot: true,
          highlight: 'ANC contact number',
          capture: [{ click: 'Antenatal visit', role: 'button', exact: true }, { waitFor: 'ANC contact number' }],
        },
        {
          title: 'Fill in the visit details',
          detail:
            'Under **Visit**, choose the **ANC contact number** (1 to 8 or more) and type the **Gestation** in weeks. Add the **Last menstrual period** and **Expected date of delivery** as YYYY-MM-DD if you have them.',
          capture: [
            { choose: '4', label: 'ANC contact number' },
            { fill: '30', label: 'Gestation (weeks)' },
          ],
        },
        {
          title: 'Record the examination',
          detail:
            'Under **Examination**, enter **Weight**, both **Blood pressure** readings, **Fundal height** and **Fetal heart rate**, and choose **Fetal presentation**, **Fetal movement**, **Swelling (oedema)** and **Pallor**. The hint under each number shows its normal range, for example **Ref: 90 – 139**.',
          shot: true,
          highlight: 'Blood pressure, systolic',
          capture: [
            { fill: '118', label: 'Blood pressure, systolic' },
            { fill: '76', label: 'Blood pressure, diastolic' },
            { fill: '142', label: 'Fetal heart rate' },
          ],
        },
        {
          title: 'Record tests and care given',
          detail:
            'Under **Tests**, record **Haemoglobin**, **Urine protein**, **HIV status**, **Syphilis**, **Malaria test** and **Blood group and rhesus**. Under **Care given**, record **Malaria prevention (IPTp)**, **Iron and folic acid**, **Tetanus-diphtheria (Td)**, **Mosquito net** and **Deworming**.',
          capture: [
            { choose: 'Negative', label: 'HIV status' },
            { choose: 'Dose 2', label: 'Malaria prevention (IPTp)' },
            { choose: 'Given', label: 'Iron and folic acid' },
          ],
        },
        {
          title: 'Assess risk and set the next visit',
          detail:
            'Under **Assessment**, choose any **Danger signs** (or **None**), set **Risk status** to **Low risk** or **High risk, refer**, and type the **Next visit** date as YYYY-MM-DD. Add anything else in **Notes**.',
          shot: true,
          highlight: 'Risk status',
          capture: [
            { choose: 'None', label: 'Danger signs' },
            { choose: 'Low risk', label: 'Risk status' },
          ],
        },
        {
          title: 'Save the record',
          detail:
            'Click **Save**. You will see **Antenatal visit saved** and the panel closes. The record appears in the box with a summary such as **Contact 4 · 30 weeks · Low risk**, plus a tag showing how many values were flagged, if any. Click the record to see every value with its flag.',
          shot: true,
          highlight: 'Contact 4',
          capture: [{ click: 'Save', role: 'button', exact: true }, { waitFor: 'Antenatal visit saved' }],
        },
        {
          title: 'Act on flagged values',
          detail:
            'A flagged blood pressure, fetal heart rate or danger sign needs action today: tell the midwife or doctor in charge, or use **Message a team about this visit** on the left. A **High risk, refer** status should be followed by a referral.',
        },
      ],
      tips: [
        'Type dates as YYYY-MM-DD, for example 2027-03-14.',
        'Blood pressure of 140/90 or more, a fetal heart rate below 110 or above 160, and reduced or absent fetal movement are flagged for you.',
        'If a required field is empty, a message names it when you click **Save**, and nothing is saved until it is filled in.',
      ],
    },
    {
      slug: 'record-birth',
      title: 'Record a birth',
      goal: 'Record the delivery for mother and baby on one form, including Apgar scores and birth doses.',
      roles: [NURSE, DOCTOR],
      minutes: 5,
      captureAs: 'nurse',
      captureStart: '/maternity',
      steps: [
        {
          title: "Open the mother's visit",
          detail:
            "On **Mother & child**, click **Open visit** in the mother's row. The birth is recorded on the mother's visit.",
          capture: openFirstVisit,
        },
        {
          title: 'Click Delivery',
          detail:
            'In **Antenatal, birth and immunization**, click **Delivery**. The form has three sections: **Birth**, **Mother** and **Baby**.',
          shot: true,
          highlight: 'Date and time of birth',
          capture: [{ click: 'Delivery', role: 'button', exact: true }, { waitFor: 'Date and time of birth' }],
        },
        {
          title: 'Record the birth details',
          detail:
            'Type the **Date and time of birth** as YYYY-MM-DD HH:MM, for example 2026-12-20 14:30, and the **Gestation** in weeks. Choose the **Place of birth** and the **Mode of delivery**, and type who it was **Attended by**. The date, gestation and mode are required.',
          capture: [
            { fill: '2026-12-20 14:30', placeholder: 'YYYY-MM-DD HH:MM' },
            { fill: '39', label: 'Gestation (weeks)' },
            { choose: 'Spontaneous vaginal', label: 'Mode of delivery' },
          ],
        },
        {
          title: "Record the mother's condition",
          detail:
            'Under **Mother**, choose the **Third stage** management, type the **Blood loss** in mL, and record any **Perineal tear**, **Episiotomy** and **Complications**. **Condition of mother** is required. Blood loss over 500 mL is flagged, and over 1000 mL is flagged as critical.',
          shot: true,
          highlight: 'Condition of mother',
          capture: [
            { fill: '250', label: 'Blood loss (mL)' },
            { choose: 'Stable', label: 'Condition of mother' },
          ],
        },
        {
          title: 'Record the baby',
          detail:
            'Under **Baby**, choose the **Outcome** and **Sex** and type the **Birth weight** in grams; all three are required. Add both Apgar scores, any **Resuscitation** and **Complications**, whether **Breastfeeding started within an hour**, and whether the **BCG, polio and hepatitis B birth doses** were given.',
          shot: true,
          highlight: 'Birth weight (g)',
          capture: [
            { choose: 'Live birth', label: 'Outcome' },
            { choose: 'Female', label: 'Sex' },
            { fill: '3200', label: 'Birth weight (g)' },
            { fill: '8', label: 'Apgar, 1 minute' },
            { fill: '9', label: 'Apgar, 5 minutes' },
          ],
        },
        {
          title: 'Save and check the flags',
          detail:
            'Click **Save**. You will see **Delivery saved**, and the record shows a summary such as **Live birth · Spontaneous vaginal · 3200 g**. A birth weight under 2500 g, an Apgar score under 7, a stillbirth or any complication is flagged so the team can follow up.',
        },
        {
          title: "Plan the baby's first vaccines",
          detail:
            "Birth doses are recorded on the baby's own record. Ask reception to register the baby and check the baby in for immunization, then record each dose with **Immunization**.",
        },
      ],
      tips: [
        'Type the actual time of birth, not the time you fill in the form.',
        'Giving birth is a billed service: it is charged when reception checks the mother in for **Giving birth**.',
      ],
    },
    {
      slug: 'postnatal-check',
      title: 'Record a postnatal check',
      goal: 'Check mother and baby after the birth and record danger signs and family planning.',
      roles: [NURSE, DOCTOR],
      minutes: 4,
      steps: [
        {
          title: 'Open the visit',
          detail: 'On **Mother & child**, click **Open visit** for the mother checked in for a postnatal visit.',
        },
        {
          title: 'Click Postnatal visit',
          detail:
            'In **Antenatal, birth and immunization**, click **Postnatal visit**. Type **Days since birth** first; it is the only required field.',
          shot: true,
          highlight: 'Days since birth',
        },
        {
          title: 'Check the mother',
          detail:
            "Under **Mother**, record the mother's blood pressure and temperature, and choose **Uterus**, **Lochia**, **Wound or tear**, **Breasts** and any **Danger signs**.",
        },
        {
          title: 'Check the baby',
          detail:
            'Under **Baby**, type **Baby, weight** in grams and choose **Cord**, **Feeding**, **Jaundice** and any **Danger signs** for the baby.',
        },
        {
          title: 'Plan and save',
          detail:
            'Under **Plan**, choose **Family planning** (**Counselled**, **Method given** or **Declined**) and type the **Next visit** as YYYY-MM-DD. Click **Save**. You will see **Postnatal visit saved**, and the record shows a summary such as **Day 6 · Exclusive breastfeeding**.',
          shot: true,
          highlight: 'Save',
        },
        {
          title: 'Follow up flagged findings',
          detail:
            'Anything outside the normal answer is flagged, for example a temperature above 37.5 °C, a poorly contracted uterus, foul-smelling lochia, a red or discharging cord, jaundice or any danger sign. Act on it before mother and baby go home.',
        },
      ],
      tips: [
        'Mother and baby are checked on the same form; the baby does not need a separate record for this check.',
        'Use **Notes** for anything the form does not cover, such as advice you gave.',
      ],
    },
    {
      slug: 'record-immunization',
      title: 'Give and record a vaccine',
      goal: 'Record a vaccine dose with its batch and expiry, and know whether it is free or billed.',
      roles: [NURSE],
      minutes: 3,
      video: true,
      captureAs: 'nurse',
      captureStart: '/maternity',
      steps: [
        {
          title: "Open the patient's visit",
          detail:
            'On **Mother & child**, click **Open visit** for the patient checked in for immunization, or for a mother at her antenatal visit.',
          capture: openFirstVisit,
        },
        {
          title: 'Click Immunization',
          detail:
            'In **Antenatal, birth and immunization**, click **Immunization**. The form has two parts: **Vaccine** and **Given**.',
          capture: [{ click: 'Immunization', role: 'button', exact: true }, { waitFor: 'Batch number' }],
        },
        {
          title: 'Pick the vaccine',
          detail:
            'Choose the **Vaccine**, for example **Tetanus-diphtheria (Td)** for a pregnant woman. A line shows its schedule and whether it is free: **Free: national programme vaccine.** or **Private vaccine: billed from Services.** The usual **Route** and **Site** fill in by themselves, and **Dose** lists only the doses that exist for that vaccine.',
          shot: true,
          highlight: 'Free: national programme vaccine.',
          capture: [{ choose: 'Tetanus-diphtheria (Td)', label: 'Vaccine' }],
        },
        {
          title: 'Enter dose, batch and expiry',
          detail:
            'Choose the **Dose**, for example **Dose 2**. Copy the **Batch number** and the **Expiry date** (YYYY-MM-DD) from the vial, and check the vial has not expired before you give it.',
          shot: true,
          highlight: 'Batch number',
          capture: [
            { choose: 'Dose 2', label: 'Dose' },
            { fill: 'TD24117', label: 'Batch number' },
            { fill: '2027-09-30', label: 'Expiry date' },
          ],
        },
        {
          title: 'Check route and site, then reaction',
          detail:
            'Make sure **Route** and **Site** match what you did, and change them if not. After the waiting time, choose the **Reaction after the dose**, and type when the **Next dose due** is.',
          capture: [
            { choose: 'None', label: 'Reaction after the dose' },
            { fill: '2027-06-28', label: 'Next dose due' },
          ],
        },
        {
          title: 'Save the record',
          detail:
            'Click **Save**. You will see **Immunization saved**, and the dose appears in the box, for example **Tetanus-diphtheria (Td) · Dose 2 · batch TD24117**. A private vaccine is added to the bill when you save; national programme vaccines are free.',
          shot: true,
          highlight: 'Tetanus-diphtheria (Td)',
          capture: [{ click: 'Save', role: 'button', exact: true }, { waitFor: 'Immunization saved' }],
        },
        {
          title: 'Report any reaction',
          detail:
            'Any reaction other than **None** is flagged on the record. For **Severe, report**, treat the patient, tell the doctor and report it the way your facility reports side effects of vaccines.',
        },
      ],
      tips: [
        'Check every dose against the Ministry of Health schedule poster in your clinic.',
        'Tell the patient before giving a private vaccine (typhoid, hepatitis A, adult hepatitis B, influenza, rabies, meningococcal or varicella): it is billed at its price in **Services**.',
      ],
    },
    {
      slug: 'clinic-registers',
      title: 'Find a record in the registers',
      goal: 'Search the antenatal, birth, postnatal and immunization registers by patient and date.',
      roles: [NURSE, DOCTOR, ADMIN],
      minutes: 2,
      captureAs: 'nurse',
      captureStart: '/maternity',
      steps: [
        {
          title: 'Open the register you need',
          detail:
            'On **Mother & child**, click **Antenatal**, **Births**, **Postnatal** or **Immunization**. Each tab lists every record of that kind, newest first, with the **Date**, **Patient**, a one-line summary under **Record**, **Flags** and who recorded it.',
          shot: true,
          highlight: 'Antenatal',
          capture: [{ click: 'Antenatal', role: 'button', exact: true }, { waitFor: 'Recorded by' }],
        },
        {
          title: 'Search by patient',
          detail: 'Type a name or MRN in **Search patient name / MRN**. The list narrows as you type.',
          capture: [{ fill: 'Nansubuga', placeholder: 'Search patient name / MRN' }, { waitFor: 'Aisha Nansubuga' }],
        },
        {
          title: 'Limit the dates',
          detail:
            'Set **From** and **To** to see one day, week or month, for example every antenatal contact this month.',
        },
        {
          title: 'Open a record',
          detail:
            'Click a row to see every value with its unit, normal range and flag. Click **Open the visit** to go to the visit it was recorded on. Click the row again to close it.',
          shot: true,
          highlight: 'Open the visit',
          capture: [{ click: 'Nansubuga', role: 'row', nth: 0 }, { waitFor: 'Open the visit' }],
        },
        {
          title: 'Follow up flagged records',
          detail:
            'The **Flags** column counts the values that were out of range or need follow-up. Use it to find mothers and children to call back.',
        },
      ],
      tips: [
        'For a monthly count, set **From** and **To** to the month and read the total under the table, for example **Showing 1–20 of 57**.',
      ],
    },
    {
      slug: 'correct-a-record',
      title: 'Correct a saved record',
      goal: 'Fix a mistake in a saved antenatal, birth, postnatal or immunization record, keeping the reason and the earlier values.',
      roles: [NURSE, DOCTOR, ADMIN],
      minutes: 2,
      captureAs: 'nurse',
      captureStart: '/maternity',
      steps: [
        {
          title: 'Open the record',
          detail:
            "On **Mother & child**, open the register, for example **Antenatal**, search the patient's name and click the row.",
          capture: [
            { click: 'Antenatal', role: 'button', exact: true },
            { fill: 'Nansubuga', placeholder: 'Search patient name / MRN' },
            { waitFor: 'Aisha Nansubuga' },
            { click: 'Nansubuga', role: 'row', nth: 0 },
            { waitFor: 'Open the visit' },
          ],
        },
        {
          title: 'Click Edit record',
          detail:
            '**Edit record** shows only for the person who recorded it and for administrators. Anyone else should ask them to make the change.',
          shot: true,
          highlight: 'Edit record',
        },
        {
          title: 'Correct the values',
          detail:
            'The form opens with the saved values. Change only what was wrong, for example the **Gestation (weeks)**.',
          capture: [
            { click: 'Edit record', role: 'button' },
            { fill: '31', label: 'Gestation (weeks)' },
          ],
        },
        {
          title: 'Give the reason and save',
          detail:
            'Type the **Reason for the change**, for example "Gestation entered wrongly", and click **Save**. You see **Record updated**. If nothing was changed, the form says **Nothing changed** instead.',
          shot: true,
          highlight: 'Reason for the change',
          capture: [{ fill: 'Gestation entered wrongly', label: 'Reason for the change' }],
        },
        {
          title: 'Check the changes',
          detail:
            'The record now shows **Amended** in the register and on the record. **Changes** lists each correction: who made it, when, the reason, and each value as old → new. The earlier values are kept.',
          shot: true,
          highlight: 'Changes',
          capture: [{ click: 'Save', role: 'button', exact: true }, { waitFor: 'Record updated' }],
        },
      ],
      tips: [
        'Changing the vaccine on an immunization also changes its charge on the visit, unless that charge is already paid.',
      ],
    },
  ],
  faqs: [
    {
      question: 'Where do I add a record?',
      answer:
        "On the patient's visit page, not on the Mother & child page. From Waiting, click Open visit: the Antenatal, birth and immunization box has one button per form.",
    },
    {
      question: 'Why is the Antenatal, birth and immunization box missing?',
      answer:
        'It appears only on visits checked in for an antenatal visit, giving birth, a postnatal visit or immunization, and only for doctors, nurses and administrators. If it is missing, ask reception to check how the patient was checked in.',
    },
    {
      question: 'Which vaccines are free?',
      answer:
        'The national programme vaccines: BCG, hepatitis B birth dose, oral and injectable polio, DPT-HepB-Hib, PCV, rotavirus, malaria (R21), measles-rubella, yellow fever, HPV and Td. Private vaccines (typhoid, hepatitis A, adult hepatitis B, influenza, rabies, meningococcal and varicella) are added to the bill at their price in Services when you save the record.',
    },
    {
      question: 'What does "flagged" mean?',
      answer:
        'A value outside the normal range or an answer that needs follow-up, such as a blood pressure of 140/90 or more, a fetal heart rate outside 110 to 160, a danger sign or a high-risk status. The registers count how many values were flagged; open the record to see which.',
    },
    {
      question: 'Can I change a record after saving it?',
      answer:
        'Yes, if you recorded it or you are an administrator. Open the record from its register or the visit page and click **Edit record**. Correct the fields, type the **Reason for the change** and save. The record shows **Amended**, and **Changes** lists who changed what, when and why. Changing the vaccine on an immunization also changes its charge, unless that charge is already paid.',
    },
    {
      question: 'Are these visits charged?',
      answer:
        'Antenatal visits, postnatal visits and national programme vaccines are free. Giving birth carries a fee, billed when reception checks the mother in. Private vaccines are billed when you save the immunization record.',
    },
  ],
};

export default guide;
