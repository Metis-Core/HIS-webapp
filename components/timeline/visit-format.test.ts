import { describe, expect, it } from 'vitest';
import { QueueEntryStatusEnum, VisitIntentEnum, VisitStatusEnum } from '@/enum';
import { DepartmentEnum } from '@/enum/queue.enum';
import {
  currentStage,
  departmentLabel,
  doctorLabel,
  stageTime,
  visitPurpose,
  visitState,
  visitedDepartments,
} from './visit-format';

const stage = (sequenceNumber: number, department: DepartmentEnum, status: QueueEntryStatusEnum) => ({
  sequenceNumber,
  department,
  status,
});

const finishedVisit = [
  stage(3, DepartmentEnum.OUTPATIENT_CLINIC, QueueEntryStatusEnum.COMPLETED),
  stage(1, DepartmentEnum.RECEPTION, QueueEntryStatusEnum.COMPLETED),
  stage(2, DepartmentEnum.TRIAGE, QueueEntryStatusEnum.COMPLETED),
  stage(4, DepartmentEnum.MAIN_LABORATORY, QueueEntryStatusEnum.SKIPPED),
  stage(5, DepartmentEnum.OUTPATIENT_CLINIC, QueueEntryStatusEnum.COMPLETED),
  stage(6, DepartmentEnum.FINANCE, QueueEntryStatusEnum.COMPLETED),
];

describe('visitPurpose', () => {
  it('lists what the patient came for, without triage, in plain words', () => {
    const metadata = {
      initialIntents: [VisitIntentEnum.EXAMINATION, VisitIntentEnum.CONSULTATION, VisitIntentEnum.LAB],
    };
    expect(visitPurpose({ metadata })).toEqual(['Consultation', 'Lab tests']);
  });

  it('returns nothing for visits that predate the check-in reasons or carry unknown values', () => {
    expect(visitPurpose({ metadata: {} })).toEqual([]);
    expect(visitPurpose({ metadata: { initialIntents: ['unknown', 42] } })).toEqual([]);
  });
});

describe('visitedDepartments', () => {
  it('keeps pathway order, drops reception and skipped stages, and lists each department once', () => {
    expect(visitedDepartments(finishedVisit).map(departmentLabel)).toEqual(['Triage', 'Consultation', 'Billing']);
  });

  it('leaves out stages the patient is still waiting for', () => {
    const open = [
      stage(1, DepartmentEnum.RECEPTION, QueueEntryStatusEnum.COMPLETED),
      stage(2, DepartmentEnum.TRIAGE, QueueEntryStatusEnum.IN_SERVICE),
      stage(3, DepartmentEnum.OUTPATIENT_CLINIC, QueueEntryStatusEnum.WAITING),
    ];
    expect(visitedDepartments(open)).toEqual([DepartmentEnum.TRIAGE]);
  });
});

describe('visitState and currentStage', () => {
  it('treats an open visit with an unfinished stage as in progress, at its first open stage', () => {
    const queueEntries = [
      stage(3, DepartmentEnum.MAIN_PHARMACY, QueueEntryStatusEnum.WAITING),
      stage(2, DepartmentEnum.MAIN_LABORATORY, QueueEntryStatusEnum.CALLED),
      stage(1, DepartmentEnum.RECEPTION, QueueEntryStatusEnum.COMPLETED),
    ];
    expect(visitState({ status: VisitStatusEnum.OPEN, queueEntries })).toBe('in_progress');
    expect(currentStage(queueEntries)?.department).toBe(DepartmentEnum.MAIN_LABORATORY);
  });

  it('treats an open visit with every stage finished as completed', () => {
    expect(visitState({ status: VisitStatusEnum.OPEN, queueEntries: finishedVisit })).toBe('completed');
    expect(currentStage(finishedVisit)).toBeNull();
  });

  it('keeps a cancelled or no-show status set on the visit itself', () => {
    expect(visitState({ status: VisitStatusEnum.CANCELLED, queueEntries: [] })).toBe('cancelled');
    expect(visitState({ status: VisitStatusEnum.NO_SHOW, queueEntries: [] })).toBe('no_show');
  });
});

describe('doctorLabel and stageTime', () => {
  it('names the assigned doctor, or nothing when none was assigned', () => {
    expect(doctorLabel({ assignedDoctor: { id: 'd1', username: 'okello' } })).toBe('Dr okello');
    expect(doctorLabel({ assignedDoctor: null })).toBeNull();
  });

  it('shows the time alone on the day of the visit and adds the date on later days', () => {
    const start = new Date(2026, 11, 28, 8, 30);
    expect(stageTime(new Date(2026, 11, 28, 14, 5), start)).toBe('14:05');
    expect(stageTime(new Date(2026, 11, 29, 8, 10), start)).toBe('29 Dec, 08:10');
  });
});
