import { afterEach, describe, expect, it, vi } from 'vitest';
import { NotificationPriorityEnum, NotificationTypeEnum } from '@/enum/notification.enum';
import {
  DEFAULT_POP_UP_ALERTS,
  parsePopUpAlerts,
  popsUp,
  popUpAlertFor,
  readPopUpAlerts,
  savePopUpAlerts,
  subscribeToPopUpAlerts,
} from './pop-up-alerts';

const { LAB_RESULT, LAB_ORDER, PRESCRIPTION, QUEUE, VISIT, MESSAGE, INVENTORY, SYSTEM, GENERAL } = NotificationTypeEnum;
const allOff = { labResults: false, prescriptions: false, queueUpdates: false, systemAlerts: false };

describe('popUpAlertFor', () => {
  it('puts each notification type under one of the four Settings switches', () => {
    expect([LAB_RESULT, LAB_ORDER].map(popUpAlertFor)).toEqual(['labResults', 'labResults']);
    expect(popUpAlertFor(PRESCRIPTION)).toBe('prescriptions');
    expect([QUEUE, VISIT].map(popUpAlertFor)).toEqual(['queueUpdates', 'queueUpdates']);
    expect([MESSAGE, INVENTORY, SYSTEM, GENERAL].map(popUpAlertFor)).toEqual(Array(4).fill('systemAlerts'));
  });

  it('never leaves a type without a switch', () => {
    const switches = Object.keys(DEFAULT_POP_UP_ALERTS);
    Object.values(NotificationTypeEnum).forEach((type) => expect(switches).toContain(popUpAlertFor(type)));
  });
});

describe('popsUp', () => {
  it('follows the switch for the type', () => {
    const labResult = { type: LAB_RESULT, priority: NotificationPriorityEnum.HIGH };
    expect(popsUp(labResult, DEFAULT_POP_UP_ALERTS)).toBe(true);
    expect(popsUp(labResult, { ...DEFAULT_POP_UP_ALERTS, labResults: false })).toBe(false);
    expect(popsUp(labResult, { ...allOff, labResults: true })).toBe(true);
  });

  it('always pops up critical alerts', () => {
    expect(popsUp({ type: LAB_RESULT, priority: NotificationPriorityEnum.CRITICAL }, allOff)).toBe(true);
    expect(popsUp({ type: INVENTORY, priority: NotificationPriorityEnum.CRITICAL }, allOff)).toBe(true);
  });
});

describe('parsePopUpAlerts', () => {
  it('turns everything on until a choice is saved', () => {
    expect(parsePopUpAlerts(null)).toEqual(DEFAULT_POP_UP_ALERTS);
  });

  it('keeps saved choices and fills in the rest', () => {
    expect(parsePopUpAlerts('{"queueUpdates":false}')).toEqual({ ...DEFAULT_POP_UP_ALERTS, queueUpdates: false });
  });

  it('ignores damaged or unexpected values', () => {
    expect(parsePopUpAlerts('not json')).toEqual(DEFAULT_POP_UP_ALERTS);
    expect(parsePopUpAlerts('null')).toEqual(DEFAULT_POP_UP_ALERTS);
    expect(parsePopUpAlerts('{"labResults":"no"}')).toEqual(DEFAULT_POP_UP_ALERTS);
  });
});

describe('saving choices', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('tells listeners in this tab and is read back', () => {
    const stored = new Map<string, string>();
    const fakeWindow = Object.assign(new EventTarget(), {
      localStorage: {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => stored.set(key, value),
      },
    });
    vi.stubGlobal('window', fakeWindow);
    const onChange = vi.fn();
    const unsubscribe = subscribeToPopUpAlerts(onChange);

    savePopUpAlerts({ ...DEFAULT_POP_UP_ALERTS, prescriptions: false });
    unsubscribe();
    savePopUpAlerts(DEFAULT_POP_UP_ALERTS);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(readPopUpAlerts()).toEqual(DEFAULT_POP_UP_ALERTS);
  });
});
