import { parse as chronoParse } from 'chrono-node';

const excludeList: string[] = [
  "morning",
  "night",
  "today",
]

export function parseUserDate(text: string, ref: Date = new Date()) {
  const result = chronoParse(text.trim(), ref, { forwardDate: true });
  if (result.length != 1) {
    return undefined;
  }
  const [d] = result;
  if (excludeList.includes(d.text.trim().toLocaleLowerCase())) {
    return undefined;
  }
  return d.date();
}
