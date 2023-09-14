export function classList(
  ...args: (string | false | null | undefined)[]
): string {
  return args.filter((a) => !!a).join(' ');
}
