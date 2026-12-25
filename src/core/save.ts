import type { Progress } from "./work";

const KEY = "office-work.save.v1";
// A function, because browsers that block storage throw on reading `localStorage`.
type Store = () => Pick<Storage, "getItem" | "setItem">;

const isCount = (n: unknown): n is number => Number.isSafeInteger(n) && (n as number) >= 0;

// Returns undefined when there is no save, or it can't be read.
export function load(store: Store): Progress | undefined {
  try {
    const data = JSON.parse(store().getItem(KEY) ?? "null");
    if (isCount(data?.reviews) && isCount(data?.errors)) {
      return { reviews: data.reviews, errors: data.errors };
    }
  } catch {
    // Storage is blocked or the save is damaged. Start fresh.
  }
  return undefined;
}

// Returns false when the browser refuses to store the save.
export function save(store: Store, progress: Progress): boolean {
  try {
    store().setItem(KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}
