/**
 * Puts the made-up patients in content/training/DEMO_DATA.md at their stages, through the demo API,
 * so every lesson has something real to work on. Safe to re-run: existing patients are left alone.
 */
import { API_URL, DEMO_PASSWORD, DEMO_USERNAMES, type DemoKey } from './env';

type Json = Record<string, unknown>;
interface Page<T> {
  items: T[];
}
interface Entity {
  id: string;
  [key: string]: unknown;
}

const unwrap = (body: unknown) =>
  body && typeof body === 'object' && (body as Json).status === 'success' && 'data' in (body as Json)
    ? (body as Json).data
    : body;

class Api {
  constructor(
    readonly who: string,
    private readonly token: string,
  ) {}

  static async login(key: DemoKey): Promise<Api> {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier: DEMO_USERNAMES[key], password: DEMO_PASSWORD }),
    });
    const body = unwrap(await response.json()) as { tokens?: { accessToken: string } };
    if (!response.ok || !body.tokens) throw new Error(`Sign-in failed for ${DEMO_USERNAMES[key]} (${response.status})`);
    return new Api(DEMO_USERNAMES[key], body.tokens.accessToken);
  }

  async call<T = Entity>(method: string, path: string, body?: unknown): Promise<T> {
    const response = await fetch(`${API_URL}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${this.token}` },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await response.text();
    const parsed: unknown = text ? JSON.parse(text) : null;
    if (!response.ok) {
      const error = (parsed as { error?: { message?: string }; message?: unknown } | null) ?? {};
      throw new Error(
        `${this.who} ${method} ${path} → ${response.status}: ${error.error?.message ?? JSON.stringify(error.message)}`,
      );
    }
    return unwrap(parsed) as T;
  }

  get = <T = Entity>(path: string) => this.call<T>('GET', path);
  post = <T = Entity>(path: string, body?: unknown) => this.call<T>('POST', path, body ?? {});
  patch = <T = Entity>(path: string, body: unknown) => this.call<T>('PATCH', path, body);
}

const LAB_PRICES: Record<string, number> = {
  hematology: 15000,
  chemistry: 25000,
  microbiology: 30000,
  immunology: 35000,
  urinalysis: 8000,
  parasitology: 10000,
  radiology: 40000,
  histopathology: 80000,
  other: 20000,
};

const PATIENTS = [
  { firstName: 'Sarah', lastName: 'Nakato', gender: 'female', dateOfBirth: '1997-03-14', phone: '+256 700 000 101' },
  { firstName: 'Joseph', lastName: 'Ssempala', gender: 'male', dateOfBirth: '1996-07-02', phone: '+256 700 000 102' },
  { firstName: 'John', lastName: 'Okello', gender: 'male', dateOfBirth: '1981-01-20', phone: '+256 700 000 103' },
  { firstName: 'Grace', lastName: 'Namuli', gender: 'female', dateOfBirth: '1992-05-09', phone: '+256 700 000 104' },
  { firstName: 'Peter', lastName: 'Mugisha', gender: 'male', dateOfBirth: '1974-11-30', phone: '+256 700 000 105' },
  { firstName: 'Moses', lastName: 'Kiggundu', gender: 'male', dateOfBirth: '2018-02-17', phone: '+256 700 000 106' },
  { firstName: 'David', lastName: 'Ochieng', gender: 'male', dateOfBirth: '1988-09-12', phone: '+256 700 000 107' },
  { firstName: 'Ruth', lastName: 'Atim', gender: 'female', dateOfBirth: '1965-04-25', phone: '+256 700 000 108' },
  { firstName: 'Aisha', lastName: 'Nansubuga', gender: 'female', dateOfBirth: '2000-08-03', phone: '+256 700 000 109' },
  { firstName: 'Esther', lastName: 'Achieng', gender: 'female', dateOfBirth: '1985-12-15', phone: '+256 700 000 110' },
  { firstName: 'Brian', lastName: 'Waiswa', gender: 'male', dateOfBirth: '1993-06-21', phone: '+256 700 000 111' },
] as const;

type PatientName = `${(typeof PATIENTS)[number]['firstName']} ${(typeof PATIENTS)[number]['lastName']}`;

const step = async (label: string, work: () => Promise<unknown>) => {
  try {
    await work();
    console.log(`  ✓ ${label}`);
  } catch (error) {
    console.log(`  ✗ ${label}: ${(error as Error).message}`);
  }
};

const find = (items: Entity[], test: (item: Entity) => boolean, what: string) => {
  const match = items.find(test);
  if (!match) throw new Error(`No ${what} in the demo catalogue`);
  return match;
};

const nameMatches = (pattern: RegExp) => (item: Entity) => pattern.test(String(item.name ?? ''));

const nextMonday = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + ((8 - date.getDay()) % 7 || 7));
  return date;
};

async function main() {
  console.log(`Seeding the demo story through ${API_URL}`);
  const [admin, reception, nurse, doctor, lab] = await Promise.all(
    (['admin', 'reception', 'nurse', 'doctor', 'lab'] as const).map((key) => Api.login(key)),
  );

  const staff = (await admin.get<Page<Entity>>('/users?limit=100')).items;
  const userId = (username: string) => find(staff, (user) => user.username === username, username).id;

  const existing = (await reception.get<Page<Entity>>('/patients?search=Nakato&limit=5')).items;
  if (existing.length > 0) {
    console.log('Demo story already seeded (Sarah Nakato exists) — nothing to do.');
    return;
  }

  console.log('Catalogues and stock');
  const labTests = (await admin.get<Page<Entity>>('/lab/tests?limit=100')).items;
  await step('price and switch on lab tests', () =>
    Promise.all(
      labTests
        .filter((test) => !test.isActive || !test.price)
        .map((test) =>
          admin.patch(`/lab/tests/${test.id}`, {
            price: Number(test.price) || LAB_PRICES[String(test.category)] || 20000,
            isActive: true,
          }),
        ),
    ),
  );
  const fbc = find(labTests, nameMatches(/complete blood count|full blood count|haemogram/i), 'blood count test');
  const malaria = find(labTests, nameMatches(/malaria/i), 'malaria test');
  await step('lowest prices for the discount lessons', async () => {
    await admin.patch(`/price-list/lab/${fbc.id}`, { minPrice: 12000 });
    const consultation = await admin.get<Entity>('/services/consultation-fee');
    await admin.patch(`/price-list/service/${consultation.id}`, {
      minPrice: Math.round(Number(consultation.fee) * 0.75),
    });
  });

  const stores = (await admin.get<Page<Entity>>('/inventory/stores?limit=50')).items;
  const pharmacyStore =
    stores.find((store) => store.department === 'main_pharmacy') ??
    (await admin.post<Entity>('/inventory/stores', {
      name: 'Main pharmacy',
      type: 'DEPARTMENT',
      department: 'main_pharmacy',
    }));
  if (!stores.some((store) => store.department === 'main_laboratory')) {
    await step('lab store', () =>
      admin.post('/inventory/stores', { name: 'Main laboratory', type: 'DEPARTMENT', department: 'main_laboratory' }),
    );
  }
  const medicines = [
    ...(await admin.get<Page<Entity>>('/inventory/items?limit=100&page=1')).items,
    ...(await admin.get<Page<Entity>>('/inventory/items?limit=100&page=2')).items,
  ];
  const medicine = async (name: string) =>
    find(
      (await admin.get<Page<Entity>>(`/inventory/items?search=${encodeURIComponent(name)}&limit=10`)).items,
      (item) => item.name === name,
      name,
    );
  const amoxicillin = await medicine('Amoxicillin 500 mg Capsule');
  const paracetamol = await medicine('Paracetamol 500 mg Tablet');
  const prescribed = new Set([amoxicillin.id, paracetamol.id]);
  const stocked = await admin.get<{ total?: number; meta?: { total: number } }>(
    `/inventory/stock?storeId=${pharmacyStore.id}&limit=1`,
  );
  await step('stock in the main pharmacy', async () => {
    if ((stocked.meta?.total ?? stocked.total ?? 0) > 0) return;
    await Promise.all(
      medicines.map((item, index) =>
        admin.post('/inventory/transactions', {
          storeId: pharmacyStore.id,
          itemId: item.id,
          type: 'RECEIPT',
          quantity: index % 13 === 5 && !prescribed.has(item.id) ? 6 : 400,
          quantityUnit: 'UNIT',
          batchNumber: `DEMO-${String(index + 1).padStart(3, '0')}`,
          expiryDate: index % 11 === 3 ? '2027-02-28' : '2028-06-30',
          notes: 'Opening stock for the demo',
        }),
      ),
    );
  });

  console.log('Patients');
  const ids = {} as Record<PatientName, string>;
  for (const patient of PATIENTS) {
    const created = await reception.post('/patients', {
      ...patient,
      address: 'Kampala',
      city: 'Kampala',
      emergencyContact: {
        name: `${patient.lastName} family`,
        phone: patient.phone.replace(/\d{3}$/, '900'),
        relationship: 'Relative',
      },
    });
    ids[`${patient.firstName} ${patient.lastName}` as PatientName] = created.id;
  }
  const doctorId = userId('demo.doctor');

  const checkIn = (name: PatientName, extra: Json = {}) =>
    reception.post('/visits', { patientId: ids[name], preferredDoctorId: doctorId, ...extra });
  const triage = (name: PatientName, visitId: string, complaint: string, vitals: Json = {}) =>
    nurse.post('/triage', {
      patientId: ids[name],
      visitId,
      acuity: 'LEVEL_4',
      status: 'COMPLETED',
      chiefComplaint: complaint,
      temperatureC: 37.4,
      heartRate: 84,
      respiratoryRate: 18,
      bloodPressureSystolic: 124,
      bloodPressureDiastolic: 82,
      oxygenSaturation: 98,
      weightKg: 68,
      ...vitals,
    });
  // The doctor's Waiting list starts and opens encounters this way, so seeded patients leave it the same way.
  const consult = async (name: PatientName, visitId: string, triageId: string, complaint: string) => {
    const entries = await doctor.get<Entity[]>(`/visits/queue/visit/${visitId}`);
    const clinic = find(
      entries,
      (entry) => entry.department === 'outpatient_clinic' && ['waiting', 'called'].includes(String(entry.status)),
      `open outpatient stage for ${name}`,
    );
    if (clinic.status === 'waiting') await doctor.post(`/visits/queue/entries/${clinic.id}/call`);
    await doctor.post(`/visits/queue/entries/${clinic.id}/start`);
    return doctor.post('/consultations', {
      patientId: ids[name],
      visitId,
      triageId,
      chiefComplaint: complaint,
      type: 'outpatient',
      department: 'outpatient_clinic',
    });
  };
  const throughDoctor = async (name: PatientName, complaint: string, vitals?: Json) => {
    const visit = await checkIn(name);
    const triaged = await triage(name, visit.id, complaint, vitals);
    const consultation = await consult(name, visit.id, triaged.id, complaint);
    return { visit, consultation };
  };

  console.log('Visits at each stage');
  await step('Grace Namuli waiting for the doctor', async () => {
    const visit = await checkIn('Grace Namuli');
    await triage('Grace Namuli', visit.id, 'Headache and fever for three days', { temperatureC: 38.3, heartRate: 98 });
  });
  await step('John Okello waiting for triage', () => checkIn('John Okello', { preferredDoctorId: undefined }));
  await step('Peter Mugisha with lab tests ordered', async () => {
    const { consultation } = await throughDoctor('Peter Mugisha', 'Tiredness and dizziness for two weeks');
    await doctor.post(`/consultations/${consultation.id}/lab-orders`, {
      items: [{ testId: fbc.id }, { testId: malaria.id }],
      clinicalNotes: 'Pale, suspected anaemia',
    });
  });
  await step('Moses Kiggundu with a chest X-ray ordered', async () => {
    const { visit, consultation } = await throughDoctor('Moses Kiggundu', 'Cough for two weeks', { weightKg: 24 });
    const tests = (await doctor.get<Page<Entity>>('/orders/tests?search=chest&limit=10')).items;
    const xray = find(tests, (test) => test.code === 'XR-CHEST', 'chest X-ray (XR-CHEST)');
    await doctor.post('/orders', {
      patientId: ids['Moses Kiggundu'],
      visitId: visit.id,
      consultationId: consultation.id,
      testId: xray.id,
      indication: 'Persistent cough, rule out pneumonia',
    });
  });
  await step('David Ochieng with a prescription at the pharmacy', async () => {
    const { consultation } = await throughDoctor('David Ochieng', 'Sore throat and fever');
    await doctor.post(`/consultations/${consultation.id}/prescriptions`, {
      items: [
        { itemId: amoxicillin.id, dosage: '500 mg', frequency: 'Three times a day', duration: '5 days', quantity: 15 },
        { itemId: paracetamol.id, dosage: '1 g', frequency: 'Three times a day', duration: '3 days', quantity: 18 },
      ],
    });
  });
  await step('Ruth Atim finished with an unpaid invoice', async () => {
    const { consultation } = await throughDoctor('Ruth Atim', 'Follow-up for blood pressure');
    await doctor.post(`/consultations/${consultation.id}/complete`, {});
  });
  await step('Aisha Nansubuga in for an antenatal visit', () =>
    reception.post('/visits/service', { patientId: ids['Aisha Nansubuga'], service: 'antenatal' }),
  );
  await step('Brian Waiswa sent to the lab as a walk-in', () =>
    reception.post('/visits/lab-only', { patientId: ids['Brian Waiswa'] }),
  );
  await step('Esther Achieng with a past visit, paid', async () => {
    const { visit, consultation } = await throughDoctor('Esther Achieng', 'Back pain after lifting');
    await doctor.post(`/consultations/${consultation.id}/complete`, {});
    const invoice = await reception.get<{ invoice: Entity; balance: number }>(`/invoices/visit/${visit.id}`);
    if (invoice.balance > 0) {
      await reception.post('/payments', { invoiceId: invoice.invoice.id, amount: invoice.balance, method: 'cash' });
    }
  });

  console.log('Availability, messages and notifications');
  const monday = nextMonday();
  await step('demo.nurse on leave next week', () =>
    admin.post(`/availability/users/${userId('demo.nurse')}`, {
      status: 'on_leave',
      startsAt: monday.toISOString(),
      endsAt: new Date(monday.getTime() + 5 * 86_400_000).toISOString(),
      note: 'Annual leave',
    }),
  );
  await step('demo.lab busy for a while', () =>
    lab.post('/availability/me', { status: 'busy', durationMinutes: 120, note: 'Calibrating the analyser' }),
  );
  await step('staff messages', async () => {
    await reception.post('/messages', {
      recipientId: doctorId,
      body: 'Grace Namuli is asking how long the wait will be.',
    });
    await lab.post('/messages', {
      recipientId: doctorId,
      body: "Peter Mugisha's samples are in. Results by 3 pm.",
    });
    await nurse
      .post('/messages', { team: 'doctors', body: 'Two patients triaged and waiting.' })
      .catch(() => undefined);
  });
  await step('urgent notifications for demo.doctor', async () => {
    await admin.post('/notifications', {
      userId: doctorId,
      type: 'lab_result',
      priority: 'critical',
      title: 'Critical result: Peter Mugisha',
      body: 'Haemoglobin 6.1 g/dL. Review today.',
      actionUrl: `/patients/${ids['Peter Mugisha']}`,
    });
    await admin.post('/notifications', {
      userId: doctorId,
      type: 'queue',
      priority: 'high',
      title: 'Patient ready for Outpatient clinic',
      body: 'Grace Namuli has been triaged and is waiting for you.',
      actionUrl: '/consultations',
    });
  });
  console.log('Demo story ready.');
}

main().catch((error: unknown) => {
  console.error((error as Error).message);
  process.exit(1);
});
