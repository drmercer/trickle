/**
 * 't' followed by 8 digits of base 62 (alphanumeric, case sensitive)
 *
 * Obsidian's default IDs (superscripts at the end of lines, generated when linking to a line)
 * are 6 digits of hex, but we want more entropy to avoid collisions. And the `t` helps us
 * recognize our own IDs if needed (e.g for repairing accidental edits to IDs).
 */
export function newV2TaskId(): string {
  const chars =
    '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  let id = 't';
  for (let i = 0; i < 8; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

export interface V2Task {
  id: string;
  text: string;
  completed: boolean;
}
