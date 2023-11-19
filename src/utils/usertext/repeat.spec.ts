import { RepeatRule, parseUserRecurrence } from './repeat';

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
