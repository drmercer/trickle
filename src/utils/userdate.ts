import { parse as chronoParse } from 'chrono-node';

export function parseUserDate(text: string, ref: Date = new Date()) {
  const result = chronoParse(text.trim(), ref, { forwardDate: true })
    .filter(d => d.start.isCertain('minute') || d.text.trim().toLowerCase() === 'noon')
  if (result.length != 1) {
    return undefined;
  }
  const [d] = result;
  return d.date();
}
