// Opens the office, or the ending once the player is CTO and has not seen it.
// Each is its own download, so the office's code says nothing about the ending.
// `VITE_ENDING=1 npm run dev` plays the ending alone.
import { CTO, rankFor } from "./core/career";
import { load, save } from "./core/save";

const store = () => localStorage;
const saved = load(store);
const alone = import.meta.env.VITE_ENDING;

if (alone || (saved && rankFor(saved.merit) === CTO && saved.ended === undefined)) {
  void import("./ui/ending").then(async ({ play }) => {
    const ended = await play(saved);
    if (saved && !alone) save(store, { ...saved, ended, seen: Date.now() });
    location.reload();
  });
} else void import("./office");
