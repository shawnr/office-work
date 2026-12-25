// Where progress is kept. `?rank=9` opens a sample office at the ninth rank, to
// look at a screen without playing up to it. It lasts as long as the tab and
// leaves the real save alone.

import { RANKS } from "./core/career";
import { sampleOffice } from "./core/sample";
import { load, save } from "./core/save";

const asked = Number(new URLSearchParams(location.search).get("rank"));
const rank = Number.isInteger(asked) && asked >= 1 && asked <= RANKS.length ? asked - 1 : undefined;

export const store = () => (rank === undefined ? localStorage : sessionStorage);

const wanted = String(rank);
if (rank !== undefined && sessionStorage.getItem("sample") !== wanted) {
  sessionStorage.clear();
  sessionStorage.setItem("sample", wanted);
  save(store, sampleOffice(rank, Date.now()));
}
export const saved = load(store);
