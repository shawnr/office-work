import "./style.css";
import { load, save } from "./core/save";
import { Work } from "./core/work";
import { mountReview } from "./ui/review";

const store = () => localStorage;
const work = new Work(Math.random, load(store));

mountReview(document.querySelector<HTMLElement>("#app")!, work, () =>
  save(store, work.progress()),
);
