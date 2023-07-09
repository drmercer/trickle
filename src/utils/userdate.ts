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

export function stringifyUserDate(date: Date | number, includeDateIfNeeded: boolean = true): string {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) {
    console.log(`Invalid date!`, date);
    return 'unknown :(';
  }
  const includeDate = includeDateIfNeeded && d.toDateString() === new Date().toDateString();
  const time = d.toLocaleTimeString().toLowerCase().replace(/(\d+:\d+):\d+/, '$1').replace(/:00\b\s*/, '');
  return `${includeDate ? d.toLocaleDateString() : ''} ${time}`.trim();
}
