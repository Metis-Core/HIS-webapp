import { describe, expect, it } from 'vitest';
import { VisitTypeEnum } from '@/enum';
import { ASSIGNED_ELSEWHERE, WALK_IN_NOTICE, visitLink } from './visit-link';

const now = new Date('2026-12-29T11:00:00');
const open = (overrides: Partial<{ id: string; createdAt: Date; assignedDoctorId: string | null }> = {}) => ({
  id: 'v1',
  createdAt: new Date('2026-12-29T09:20:00'),
  visitType: VisitTypeEnum.WALK_IN,
  assignedDoctorId: null,
  ...overrides,
});

describe('visitLink', () => {
  it("names today's open visit by its check-in time and type", () => {
    const link = visitLink({ queueVisitId: null, openVisit: open(), lookupFailed: false, now });
    expect(link.tone).toBe('linked');
    expect(link.text).toMatch(/^Linked to the visit checked in at 09:20/);
  });

  it('gives the date for a visit opened on an earlier day', () => {
    const link = visitLink({
      queueVisitId: null,
      openVisit: open({ createdAt: new Date('2026-12-27T16:05:00') }),
      lookupFailed: false,
      now,
    });
    expect(link.text).toMatch(/checked in on 27 Dec at 16:05/);
  });

  it('warns a doctor when the visit belongs to another doctor', () => {
    const link = visitLink({
      queueVisitId: null,
      openVisit: open({ assignedDoctorId: 'd2' }),
      lookupFailed: false,
      doctorId: 'd1',
      now,
    });
    expect(link.warning).toBe(ASSIGNED_ELSEWHERE);
  });

  it('says a walk-in visit will be opened when the patient has none', () => {
    expect(visitLink({ queueVisitId: null, openVisit: null, lookupFailed: false, now })).toEqual({
      tone: 'walk-in',
      text: WALK_IN_NOTICE,
      warning: null,
    });
  });

  it('reports a failed lookup and a lookup still in progress', () => {
    expect(visitLink({ queueVisitId: null, openVisit: null, lookupFailed: true, now }).tone).toBe('failed');
    expect(visitLink({ queueVisitId: null, openVisit: undefined, lookupFailed: false, now }).tone).toBe('checking');
  });
});
