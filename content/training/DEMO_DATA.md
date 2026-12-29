# Training demo data

Screenshots and recordings for the Learning centre are captured from a **separate demo database** filled with made-up
people. Never capture from a database that holds real patients.

## Demo accounts

All accounts share the password in the `DEMO_PASSWORD` environment variable and are active (no password reset).

| Capture key  | Username          | Role         | Department        |
| ------------ | ----------------- | ------------ | ----------------- |
| `admin`      | `demo.admin`      | admin        | administrator     |
| `reception`  | `demo.reception`  | receptionist | reception         |
| `nurse`      | `demo.nurse`      | nurse        | triage            |
| `doctor`     | `demo.doctor`     | doctor       | outpatient_clinic |
| `lab`        | `demo.lab`        | lab_tech     | main_laboratory   |
| `pharmacist` | `demo.pharmacist` | pharmacist   | main_pharmacy     |
| `accountant` | `demo.accountant` | accountant   | finance           |

## What the demo seed creates

Catalogues: the standard service, lab, imaging/procedure, medication and diagnosis catalogues, with medicine stock in
the main pharmacy store.

Made-up patients, each left at a known stage so every lesson has something to work on:

| Patient         | Sex, age | Stage after seeding                                                             |
| --------------- | -------- | ------------------------------------------------------------------------------- |
| Sarah Nakato    | F, 29    | Registered, no visit (ready to check in)                                        |
| Joseph Ssempala | M, 30    | Registered, no visit                                                            |
| John Okello     | M, 45    | Checked in for a consultation, waiting for triage                               |
| Grace Namuli    | F, 34    | Triaged, waiting for the doctor (assigned to demo.doctor)                       |
| Peter Mugisha   | M, 52    | In consultation with demo.doctor; lab tests ordered (full blood count, malaria) |
| Moses Kiggundu  | M, 8     | In consultation with demo.doctor; chest X-ray (XR-CHEST) waiting in imaging     |
| David Ochieng   | M, 38    | Prescription at the pharmacy: amoxicillin 500 mg capsules, paracetamol 500 mg   |
| Ruth Atim       | F, 61    | Visit finished, invoice unpaid                                                  |
| Aisha Nansubuga | F, 26    | Antenatal visit checked in                                                      |
| Esther Achieng  | F, 41    | Earlier visit completed, with history                                           |
| Brian Waiswa    | M, 33    | Sent to the lab by reception as a walk-in, no tests ordered yet                 |

Also: demo.nurse has leave planned next week, staff have exchanged a few messages, and demo.doctor has unread
notifications including one critical lab result.

A lesson that needs something else creates it in its own capture steps, using new made-up names.
