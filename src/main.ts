import "@fontsource-variable/museomoderno";
import "@fontsource/kodchasan/500.css";
import "@fontsource/kodchasan/700.css";
import "./style.css";
import { RANKS, rankProgress } from "./core/career";
import { Game } from "./core/game";
import { Review } from "./core/review";
import { load, save } from "./core/save";
import { broadcasts } from "./data/broadcasts";
import { mountBoard } from "./ui/board";
import { drawField } from "./ui/field";
import { numberGlyphs, wordGlyph } from "./ui/glyph";
import { mountReview } from "./ui/review";
import { amount, duration } from "./ui/text";

const AWAY_AFTER = 5; // seconds without a frame before time counts as away
const REPORT_AFTER = 300; // seconds away before we show a report
const SAVE_EVERY = 10;

document.querySelector("#app")!.innerHTML = `
  <canvas id="field" aria-hidden="true"></canvas>
  <header>
    <div class="rank"><span data-rank-glyph></span><h1 data-rank></h1></div>
    <div class="credits"><strong data-credits></strong><span>credits</span><span class="numerals" data-numerals></span></div>
  </header>
  <main>
    <section id="review" aria-label="Review"></section>
    <section id="scripts" aria-label="Scripts"></section>
  </main>
  <nav aria-label="Views">
    <button type="button" data-view="review">Review</button>
    <button type="button" data-view="scripts">Scripts</button>
  </nav>
  <p id="message" role="status"></p>
  <dialog><div data-dialog-glyph></div><h2></h2><p></p><form method="dialog"><button>Continue</button></form></dialog>`;

const find = <T extends Element>(selector: string) => document.querySelector<T>(selector)!;
const field = find<HTMLCanvasElement>("#field");
const dialog = find<HTMLDialogElement>("dialog");
const message = find<HTMLElement>("#message");

const store = () => localStorage;
const saved = load(store);
const game = new Game(saved);
let canSave = true;

function say(text: string) {
  message.textContent = text;
}

function persist() {
  const worked = save(store, game.save(Date.now()));
  if (!worked && canSave) say("Your progress cannot be saved in this browser.");
  canSave = worked;
}

// Dialogs wait their turn, in case a report and a promotion land together.
const waiting: { title: string; text: string }[] = [];
function announce(title: string, text: string) {
  waiting.push({ title, text });
  if (!dialog.open) showNext();
}
function showNext() {
  const next = waiting.shift();
  if (!next) return;
  find("[data-dialog-glyph]").innerHTML = wordGlyph(next.title);
  dialog.querySelector("h2")!.textContent = next.title;
  dialog.querySelector("p")!.textContent = next.text;
  dialog.showModal();
}
dialog.addEventListener("close", showNext);

function showView(view: string) {
  document.body.dataset.view = view;
  for (const button of document.querySelectorAll<HTMLElement>("[data-view]")) {
    if (button !== document.body) button.setAttribute("aria-pressed", String(button.dataset.view === view));
  }
  drawn = "";
}
for (const button of document.querySelectorAll<HTMLElement>("nav button")) {
  button.addEventListener("click", () => showView(button.dataset.view!));
}

const review = mountReview(
  find("#review"),
  new Review(Math.random, broadcasts.map((b) => b.questions)),
  broadcasts,
  (right) => {
    game.reviewed(right);
    persist();
  },
  say,
);
const board = mountBoard(find("#scripts"), game, broadcasts, say, persist);

game.onPromotion = (rank) => {
  announce(RANKS[rank].title, RANKS[rank].note);
  persist();
};

let drawn = "";
function drawHeader() {
  const rank = RANKS[game.rank].title;
  const centre = review.centre();
  const progress = Math.floor(rankProgress(game.merit) * 72) / 72;
  const key = [rank, amount(game.credits), progress, innerWidth, innerHeight, Math.round(centre.x), Math.round(centre.y), document.body.dataset.view].join();
  if (key === drawn) return;
  drawn = key;
  document.body.classList.toggle("scripted", game.rank >= 1);
  find("[data-rank]").textContent = rank;
  find("[data-rank-glyph]").innerHTML = wordGlyph(rank);
  find("[data-credits]").textContent = amount(game.credits);
  find("[data-numerals]").innerHTML = numberGlyphs(game.credits);
  const at = centre.radius ? review.centre() : { x: innerWidth / 2, y: innerHeight / 2, radius: 60 };
  drawField(field, at, progress);
}

function reportAway(seconds: number) {
  const away = game.away(seconds);
  persist();
  if (seconds >= REPORT_AFTER && away.filed > 0) {
    announce(
      "While you were away",
      `Your Scripts filed ${amount(away.filed)} items in ${duration(away.seconds)} and earned ${amount(away.credits)} credits.`,
    );
  }
}

showView("review");
if (saved?.seen) reportAway((Date.now() - saved.seen) / 1000);
say(RANKS[game.rank].note);

let last = Date.now();
let lastSave = last;
function frame() {
  const now = Date.now();
  const seconds = Math.max(0, (now - last) / 1000);
  last = now;
  if (seconds > AWAY_AFTER) reportAway(seconds);
  else game.tick(seconds);
  if (now - lastSave > SAVE_EVERY * 1000) {
    lastSave = now;
    persist();
  }
  review.draw();
  board.draw();
  drawHeader();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
addEventListener("pagehide", persist);
