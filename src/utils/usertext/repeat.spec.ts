import { describe, expect, it } from 'vitest';
import {
  type RepeatRule,
  getNextOccurrence,
  parseUserRecurrence,
} from './repeat';

describe('parseUserRecurrence', () => {
  const cases: [string, RepeatRule][] = [
    [
      'Every Monday,Tue at 9am,10am and 2:30pm',
      {
        days: [{ day: 1 }, { day: 2 }],
        time: [
          { hours: 9, minutes: 0 },
          { hours: 10, minutes: 0 },
          { hours: 14, minutes: 30 },
        ],
      },
    ],
    [
      'Every Sunday,Frid',
      {
        days: [{ day: 0 }, { day: 5 }],
      },
    ],
    [
      'Every 9am,3pm',
      {
        time: [
          { hours: 9, minutes: 0 },
          { hours: 15, minutes: 0 },
        ],
      },
    ],
    [
      'Every 2 hours on Tues,Thurs',
      {
        days: [{ day: 2 }, { day: 4 }],
        time: {
          num: 2,
          unit: 'hours',
        },
      },
    ],
    [
      'Every 2 hours',
      {
        time: {
          num: 2,
          unit: 'hours',
        },
      },
    ],
  ];
  it.each(cases)('should parse "%s"', (text, repeatRule: RepeatRule) => {
    expect(parseUserRecurrence(text)).toEqual(repeatRule);
  });
});

describe('getNextOccurrence', () => {
  const cases: [string, string, string][] = [
    [
      'Sun Nov 19 2023 00:14:40',
      'Every Mon,Tue at 9am, 10am, and 2:30pm',
      'Mon Nov 20 2023 09:00:00',
    ],
    [
      'Sun Nov 19 2023 00:14:40',
      'Every 9am, 10am, and 2:30pm',
      'Sun Nov 19 2023 09:00:00',
    ],
    [
      'Sun Nov 19 2023 00:14:40',
      'Every Wed, Fri, Sunday',
      'Wed Nov 22 2023 00:00:00',
    ],
    [
      'Sun Nov 19 2023 00:14:40',
      'Every 2 hours', //
      'Sun Nov 19 2023 02:14:40',
    ],
    [
      'Sun Nov 19 2023 00:14:40',
      'Every 2 hours on Mon, Tues',
      'Mon Nov 20 2023 00:00:00',
    ],
  ];
  it.each(cases)(
    'at %s, given "%s", increment to %s',
    (current: string, rule: string, target: string) => {
      const currentDate = new Date(current);
      const targetDate = new Date(target);
      if (Number.isNaN(targetDate.getTime())) {
        throw new Error('Failed to parse date! ' + target);
      }
      const repeatRule = parseUserRecurrence(rule);
      if (!repeatRule) throw new Error('failed to parse repeat rule! ' + rule);
      expect(getNextOccurrence(currentDate, repeatRule)).toEqual(targetDate);
    },
  );
});
