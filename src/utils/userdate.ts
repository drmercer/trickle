import { parse as chronoParse } from 'chrono-node';

export function parseUserDate(text: string, ref: Date = new Date()) {
  const result = chronoParse(text.trim(), ref, { forwardDate: true });
  if (result.length != 1) {
    return undefined;
  }
  const [d] = result;
  if (!d.start.isCertain('minute')) {
    return undefined;
  }
  return d.date();
}
