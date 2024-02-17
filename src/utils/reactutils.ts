export function preventDefaultAnd<EVENT extends { preventDefault(): void }>(
  f: () => void,
) {
  return (e: EVENT) => {
    e.preventDefault();
    f();
  };
}
