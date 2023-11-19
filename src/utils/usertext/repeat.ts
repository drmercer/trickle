import { assertNever } from '../assert';
import { parseUserDate } from '../userdate';

export interface RepeatRule {
  time?: TimeOfDayTime[] | IntervalTime;
  days?: DayOfWeek[];
}

export interface TimeOfDayTime {
  /* 0-23, same as Date#getHours() */
  hours: number;
  minutes: number;
}

export type IntervalUnit = 'hours' | 'minutes';

export interface IntervalTime {
  num: number;
  unit: IntervalUnit;
}

export interface DayOfWeek {
  /** 0 = Sunday, same as Date#getDay() */
  day: number;
}

export function parseUserRecurrence(text: string): RepeatRule | undefined {
  const match1 = text.match(/every (?<days>\S.+) at (?<times>\S.+)/i);
  if (match1) {
    const { days, times } = match1.groups || {};
    const parsed = parseDaysAtTimes(days, times);
    if (parsed) {
      return parsed;
    }
  }
  const match2 = text.match(/every (?<timesOrInterval>\S.+) on (?<days>\S.+)/i);
  if (match2) {
    const { timesOrInterval, days } = match2.groups || {};
    const day = parseDays(days);
    if (day) {
      const time =
        parseInterval(timesOrInterval) || parseTimesOfDay(timesOrInterval);
      if (time) {
        return {
          days: day,
          time,
        };
      }
    }
  }
  const match = text.match(/every (?<daysOrTimesOrInterval>\S.+)/i);
  if (match) {
    const { daysOrTimesOrInterval } = match.groups || {};
    const days = parseDays(daysOrTimesOrInterval);
    if (days) {
      return { days };
    }
    const times =
      parseInterval(daysOrTimesOrInterval) ||
      parseTimesOfDay(daysOrTimesOrInterval);
    if (times) {
      return { time: times };
    }
  }
  return undefined;
}

function parseDaysAtTimes(days: string, times: string): RepeatRule | undefined {
  const day = parseDays(days);
  if (!day) {
    return undefined;
  }
  const time = parseTimesOfDay(times);
  if (!time) {
    return undefined;
  }
  return {
    days: day,
    time,
  };
}

function parseTimesOfDay(times: string): TimeOfDayTime[] | undefined {
  const ts = splitListItems(times);
  const result: TimeOfDayTime[] = [];
  for (const t of ts) {
    const date = parseUserDate(t);
    if (!date) {
      return undefined;
    }
    result.push({
      hours: date.getHours(),
      minutes: date.getMinutes(),
    });
  }
  return result;
}

const Units: [IntervalUnit, ...string[]][] = [['hours', 'hrs'], ['minutes']];

function parseInterval(interval: string): IntervalTime | undefined {
  const [, number, unit] = interval.match(/^(\d+)\s*(\w+)$/) ?? [];
  const num = Number(number);
  if (!Number.isNaN(num) && unit) {
    const lowercaseUnit = unit.toLocaleLowerCase();
    const idx = Units.findIndex((names) => {
      return findIndexOfPrefix(lowercaseUnit, names) !== undefined;
    });
    if (idx !== undefined) {
      return {
        num,
        unit: Units[idx][0],
      };
    }
  }
}

// 0 = Sunday, same as Date#getDay()
const Weekdays = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
];

function parseDays(days: string): DayOfWeek[] | undefined {
  const ds = splitListItems(days);
  const daysOfWeek: DayOfWeek[] = [];
  for (const d of ds) {
    const day = parseDay(d);
    if (day == undefined) {
      return undefined;
    }
    daysOfWeek.push({
      day,
    });
  }
  return [...new Set(daysOfWeek)].sort();
}

function parseDay(rawDay: string): number | undefined {
  return findIndexOfPrefix(rawDay.toLocaleLowerCase(), Weekdays);
}

function findIndexOfPrefix(
  maybePrefix: string,
  items: string[],
): number | undefined {
  const index = items.findIndex((item) => item.startsWith(maybePrefix));
  return index == -1 ? undefined : index;
}

function splitListItems(times: string): string[] {
  return times
    .split(/,(?:\s*\band\b\s*)?|\s*\band\b\s*/g)
    .map((t) => t.trim())
    .filter((t) => !!t);
}

export function getNextOccurrence(currentTime: Date, rule: RepeatRule): Date {
  if (!rule.time) {
    // just days
    const advanced = advanceDate(currentTime, 1, true);
    // (default to daily if no weekdays specified)
    return rule.days ? getNextDay(advanced, rule.days, true) : advanced;
  } else if (Array.isArray(rule.time)) {
    // specific times of day
    const day = rule.days
      ? getNextDay(currentTime, rule.days, true)
      : currentTime;
    const result = getNextTimeOfDay(day, rule.time);
    if (result) {
      return result;
    } else {
      return getNextOccurrence(advanceDate(day, 1, true), rule);
    }
  } else {
    const plusInterval = new Date(currentTime);
    if (rule.time.unit == 'hours') {
      plusInterval.setHours(plusInterval.getHours() + rule.time.num);
    } else if (rule.time.unit == 'minutes') {
      plusInterval.setMinutes(plusInterval.getMinutes() + rule.time.num);
    } else {
      assertNever(rule.time.unit);
    }
    return rule.days ? getNextDay(plusInterval, rule.days, true) : plusInterval;
  }
}

function getNextDay(
  ref: Date,
  days: DayOfWeek[],
  startAtMidnight: boolean,
): Date {
  const sorted = days.slice().sort((a, b) => a.day - b.day);
  const current = ref.getDay();
  const firstNext = sorted.find(({ day }) => day >= current);
  if (firstNext) {
    const diff = firstNext.day - current;
    return advanceDate(ref, diff, startAtMidnight);
  }
  return ref;
}

function advanceDate(ref: Date, diff: number, startAtMidnight: boolean) {
  const target = new Date(ref);
  target.setDate(target.getDate() + diff);
  if (diff && startAtMidnight) {
    target.setHours(0);
    target.setMinutes(0);
    target.setSeconds(0);
    target.setMilliseconds(0);
  }
  return target;
}

function getNextTimeOfDay(
  ref: Date,
  timesOfDay: TimeOfDayTime[],
): Date | undefined {
  for (const timeOfDay of timesOfDay) {
    const test = new Date(ref);
    test.setHours(timeOfDay.hours);
    test.setMinutes(timeOfDay.minutes);
    test.setSeconds(0);
    test.setMilliseconds(0);
    if (test > ref) {
      return test;
    }
  }
  return undefined;
}
