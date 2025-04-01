import type { Task } from './task.js';
import type { PageRules } from './shared.js';
import { getValue, PageRulesKey, setValue } from './storage.js';

export async function getPageRules(): Promise<PageRules[]> {
  const savedRules = await getValue(PageRulesKey);
  return (savedRules ?? DefaultPageRules) as PageRules[];
}

export async function setPageRules(newPageRules: PageRules[]): Promise<void> {
  await setValue(PageRulesKey, newPageRules);
}

const DefaultPageRules: PageRules[] = [
  { tag: 'chat', allowedUrls: ['https://app.slack.com'] },
];

export function isPageAllowed(
  task: Task,
  pageRules: PageRules[],
  url: string,
): boolean {
  // check rules
  const requiredTags: string[] = findRequiredTags(pageRules, url);
  if (requiredTags.length === 0) {
    // no tags are required, so page is allowed
    return true;
  }
  const presentTags: string[] = task.text.match(/(?<=#)\w+/g) ?? [];
  const allowingTag: string | undefined = presentTags.find((t) =>
    requiredTags.includes(t),
  );
  // TODO always allow if URL is in task?

  const allowed = !!allowingTag;
  if (allowed) {
    console.log(`Page allowed due to tag #${allowingTag}`);
  } else {
    console.log(
      `Page blocked, need one of these tags: ${requiredTags.join(', ')}`,
    );
  }
  return allowed;
}

export function findRequiredTags(
  pageRules: PageRules[],
  url: string,
): string[] {
  const applicableRulesForUrl = findApplicableRules(pageRules, url);
  if (applicableRulesForUrl.length === 0) {
    // url is not blocked by anything
    return [];
  }
  console.log('Some rules apply', { url, applicableRulesForUrl });

  return applicableRulesForUrl.map((r) => r.tag);
}

/**
 * find all rules that would allow this URL (but only allowing the rules with the longest matching pattern)
 */
export function findApplicableRules(
  pageRules: PageRules[],
  url: string,
): PageRules[] {
  const applicableRules: PageRules[] = [];
  let matchLength = 0;
  for (const rule of pageRules) {
    const matchingUrls = rule.allowedUrls.filter(
      (pattern) => pattern.length >= matchLength && urlMatches(pattern, url),
    );
    if (matchingUrls.length) {
      const newMatchLength = matchingUrls
        .map((u) => u.length)
        .reduce((a, b) => Math.max(a, b));
      if (newMatchLength > matchLength) {
        applicableRules.length = 0;
        matchLength = newMatchLength;
      }
      applicableRules.push(rule);
    }
  }
  return applicableRules;
}

export function urlMatches(pattern: string, url: string) {
  try {
    const pUrl = new URL(pattern);
    const uUrl = new URL(url);
    return (
      textMatches(pUrl.protocol, uUrl.protocol) &&
      textMatches(pUrl.hostname, uUrl.hostname) &&
      uUrl.pathname.startsWith(pUrl.pathname)
    );
  } catch (e) {
    console.warn('Invalid pattern or URL', { pattern, url });
    return false;
  }
}

const Star = '*';
const EncodedStar = encodeURIComponent(Star);
export function textMatches(pattern: string, text: string) {
  if (pattern === Star || pattern === EncodedStar) {
    return true;
  } else if (pattern.includes(Star)) {
    // be clever in case they include multiple stars (only split on the first one)
    const [before, ...afterParts] = pattern.split(Star);
    const after = afterParts.join(Star);
    return text.startsWith(before) && text.slice(before.length).endsWith(after);
  } else if (pattern.includes(EncodedStar)) {
    const [before, ...afterParts] = pattern.split(EncodedStar);
    const after = afterParts.join(EncodedStar);
    return text.startsWith(before) && text.slice(before.length).endsWith(after);
  } else {
    return text === pattern;
  }
}
