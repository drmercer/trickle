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
  return daysOfWeek;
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
