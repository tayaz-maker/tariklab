// What the first screen does without. The build (scripts/social-engine/build.mjs: LATE) makes a parcel of its own out of
// every module named there and puts in its place one that has the same names and fills them when the parcel has come; it
// tells of it here. Whoever begins a life waits until everything is here. Read straight from the source, as the tests do,
// nothing is late.
const coming: Promise<unknown>[] = [];
let here = 0;
export const late = (p: Promise<unknown>): void => {
  coming.push(p);
  p.then(
    () => here++,
    () => undefined,
  );
};
/** Whether everything has come. */
export const allHere = (): boolean => here === coming.length;
/** Do a thing as soon as everything is here: at once, most of the time. `wait` is told that it will take a moment. */
export function whenHere(then: () => void, wait: () => void, lost: () => void): void {
  if (allHere()) return then();
  wait();
  // a parcel that has just come may have brought word of others: it is not over until nobody new is named
  const again = (): void => {
    const known = coming.length;
    Promise.all(coming).then(() => (coming.length > known ? again() : then()), lost);
  };
  again();
}
