import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PASSWORD_MIN_LENGTH,
  PASSWORD_MAX_LENGTH,
  isValidPassword,
  passwordRules,
  type IPasswordContext,
} from './password-policy';

const MIN = DEFAULT_PASSWORD_MIN_LENGTH;
const GOOD = 'Plum&Kettle93 ok';

const rule = (label: string, context?: IPasswordContext) => {
  const found = passwordRules(MIN, context).find((r) => r.label === label);
  if (!found) throw new Error(`No rule "${label}"`);
  return found.test;
};

describe('password policy', () => {
  it('accepts a password that meets every rule', () => {
    expect(isValidPassword(GOOD, MIN)).toBe(true);
  });

  it('defaults to a minimum of 12', () => {
    expect(MIN).toBe(12);
  });

  it('follows the configured minimum length and labels it', () => {
    const value = 'Plum&Kettle93';
    expect(value).toHaveLength(13);
    expect(isValidPassword(value, 13)).toBe(true);
    expect(isValidPassword(value, 14)).toBe(false);
    expect(passwordRules(14)[0].label).toBe('At least 14 characters');
  });

  it('refuses more than 128 characters', () => {
    const long = 'Plum&Kettle93 '.repeat(10);
    expect(isValidPassword(long.slice(0, PASSWORD_MAX_LENGTH), MIN)).toBe(true);
    expect(isValidPassword(long.slice(0, PASSWORD_MAX_LENGTH) + 'x', MIN)).toBe(false);
  });

  it('needs upper-case, lower-case, number and symbol', () => {
    expect(rule('An upper-case letter')('plum&kettle93')).toBe(false);
    expect(rule('A lower-case letter')('PLUM&KETTLE93')).toBe(false);
    expect(rule('A number')('Plum&Kettle')).toBe(false);
    expect(rule('A symbol or space')('PlumKettle93')).toBe(false);
  });

  it('counts a space as a symbol', () => {
    expect(rule('A symbol or space')('Plum Kettle')).toBe(true);
  });

  describe('identical characters', () => {
    const noRun = rule('No run of 3 or more identical characters');
    it('passes at 2 and fails at 3', () => {
      expect(noRun('Kkeett')).toBe(true);
      expect(noRun('aaa')).toBe(false);
      expect(noRun('xx9!!!')).toBe(false);
      expect(noRun('x   y')).toBe(false);
    });
  });

  describe('sequences', () => {
    const noSequence = rule('No sequence like abcd, 4321 or qwerty');
    it('fails on 4 ascending or descending letters or digits', () => {
      expect(noSequence('abcd')).toBe(false);
      expect(noSequence('4321')).toBe(false);
      expect(noSequence('xWXYZx')).toBe(false);
      expect(noSequence('zyxw')).toBe(false);
      expect(noSequence('ABCD')).toBe(false);
      expect(noSequence('a6789b')).toBe(false);
    });

    it('passes on runs shorter than 4 and on mixed kinds', () => {
      expect(noSequence('abc1')).toBe(true);
      expect(noSequence('abc')).toBe(true);
      expect(noSequence('a1b2')).toBe(true);
      expect(noSequence('89:;')).toBe(true);
      expect(noSequence('yz{|')).toBe(true);
    });

    it('fails on keyboard rows, forwards or backwards', () => {
      expect(noSequence('qwer')).toBe(false);
      expect(noSequence('xQwErTyx')).toBe(false);
      expect(noSequence('rewq')).toBe(false);
      expect(noSequence('asdf')).toBe(false);
      expect(noSequence('lkjh')).toBe(false);
      expect(noSequence('zxcv')).toBe(false);
      expect(noSequence('mnbv')).toBe(false);
      expect(noSequence('7890')).toBe(false);
      expect(noSequence('0987')).toBe(false);
    });

    it('passes on 3 keyboard keys', () => {
      expect(noSequence('qwe')).toBe(true);
    });
  });

  describe('your details', () => {
    const context = { username: 'jmwangi', email: 'grace.okello@suubi.example', firstName: 'Jo', lastName: 'Okot' };
    const noDetails = rule("Doesn't contain your username, email or name", context);

    it('is shown only when a usable detail is given', () => {
      const labels = (c?: IPasswordContext) => passwordRules(MIN, c).map((r) => r.label);
      expect(labels()).toHaveLength(7);
      expect(labels({})).toHaveLength(7);
      expect(labels({ firstName: 'Jo', username: '  ab ' })).toHaveLength(7);
      expect(labels({ username: 'jmwangi' })).toHaveLength(8);
    });

    it('fails on the username, the email part before @ and either name', () => {
      expect(noDetails('xx-jmwangi-1')).toBe(false);
      expect(noDetails('my.GRACE.okello!')).toBe(false);
      expect(noDetails('i-am-Okot-today')).toBe(false);
      expect(noDetails('suubi.example')).toBe(true);
    });

    it('is case-insensitive', () => {
      expect(noDetails('JMWANGI')).toBe(false);
      expect(noDetails('jMwAnGi')).toBe(false);
    });

    it('ignores a name of 2 letters', () => {
      expect(noDetails('Hello-Jo-Hello')).toBe(true);
    });

    it('makes isValidPassword fail', () => {
      expect(isValidPassword('Plum&Kettle93 Okot', MIN)).toBe(true);
      expect(isValidPassword('Plum&Kettle93 Okot', MIN, context)).toBe(false);
    });
  });
});
