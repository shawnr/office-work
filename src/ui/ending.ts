// CONTAINS THE ENDING. Reveal, writing, expedition, crossing, arrival, credits.

import "@fontsource-variable/museomoderno";
import "@fontsource/kodchasan/500.css";
import "@fontsource/kodchasan/700.css";
import "../style.css";
import { CTO } from "../core/career";
import { heard, Story, voyage, VOYAGE_KINDS, type Voyage } from "../core/ending";
import { Game } from "../core/game";
import type { Saved } from "../core/game";
import { ARRIVAL, CROSSING, EXPEDITION, LANDINGS, REVEAL, THANKS, WRITING, type Beat } from "../data/ending";
import { NAMES } from "../data/requests";
import { broadcasts } from "../data/broadcasts";
import { mountBoard } from "./board";
import { drawField } from "./field";
import { numberGlyphs, sign, wordGlyph } from "./glyph";
import { setSky } from "./mood";
import { mountReview } from "./review";
import { amount } from "./text";

const words: Record<string, string | number> = {};
let credits = 0;
const fill = (text: string) => text.replace(/\{(\w+)\}/g, (_, word: string) => String(words[word]));

document.body.classList.add("ending");
document.querySelector("#app")!.innerHTML = `
  <canvas id="field" aria-hidden="true"></canvas>
  <header>
    <div class="rank"><span>${wordGlyph("CTO")}</span><h1>CTO</h1></div>
    <div class="credits" data-count></div>
  </header>
  <main></main>
  <p id="message" role="status"></p>`;
const find = <T extends Element>(selector: string) => document.querySelector<T>(selector)!;
const main = find<HTMLElement>("main");
const field = find<HTMLCanvasElement>("#field");
const say = (text: string) => (find("#message").textContent = text);

let draw = () => {};
let progress = 0;
let centre = () => ({ x: innerWidth / 2, y: innerHeight / 2, radius: 60 });

function count(value: number, label: string) {
  find("[data-count]").innerHTML =
    `<strong>${amount(value)}</strong><span>${label}</span><span class="numerals">${numberGlyphs(value)}</span>`;
}

// Shows markup with one button and waits for it.
function panel(html: string, button: string): Promise<void> {
  main.innerHTML = `<div class="panel">${html}<button type="button" class="main">${button}</button></div>`;
  say("");
  draw = () => {};
  centre = () => ({ x: innerWidth / 2, y: innerHeight / 2, radius: 60 });
  const next = main.querySelector("button")!;
  next.focus({ preventScroll: true });
  return new Promise((done) => next.addEventListener("click", () => done(), { once: true }));
}

// Plays items in order on the same screen the game started on.
function review(beats: Beat[], onStep: (index: number) => void): Promise<number> {
  main.innerHTML = `<section id="review" aria-label="Review"></section>`;
  return new Promise((done) => {
    const story = new Story(beats);
    const items = beats.map((beat, i) => {
      // The text is read when the item is shown, after `onStep` has set the year.
      return {
        ...beat.item,
        get transcript() {
          onStep(i);
          return [fill(beat.text), beat.item.transcript].filter(Boolean).join(" ");
        },
      };
    });
    const view = mountReview(find("#review"), story, items, () => {
      const { step, option } = story.answered!;
      say(fill(beats[step].replies[option]));
      if (!story.done) return;
      // Leave the last reply up long enough to read.
      find<HTMLElement>("#review").inert = true;
      setTimeout(() => {
        view.stop();
        done(option);
      }, 3500);
    }, say);
    draw = view.draw;
    centre = view.centre;
  });
}

function expedition(): Promise<Voyage> {
  main.innerHTML = `
    <div class="voyage">
      <p>${fill(EXPEDITION)}</p>
      <section id="scripts" aria-label="Scripts"></section>
      <button type="button" class="go main">Send them</button>
    </div>`;
  const game = new Game();
  const spots = [[0, 0], [0.5, 0], [1, 0], [0, 0.5], [0.5, 0.5], [1, 0.5], [0.5, 1]];
  VOYAGE_KINDS.forEach((kind, i) => game.board.add(kind, 0.5 + (spots[i][0] - 0.5) * 0.18, 0.5 + (spots[i][1] - 0.5) * 0.18));
  const go = main.querySelector<HTMLButtonElement>(".go")!;
  const describe = () => {
    const plan = voyage(game.board);
    go.setAttribute("aria-disabled", String(typeof plan === "string"));
    if (plan === "unlinked") return "Link Intake to File, by any way you like.";
    if (plan === "unlabelled") return "The ship has no destination. Label it on the way.";
    return `It will take ${plan.years} years, with ${plan.crew === 6 ? "six" : "three"} on board. The landing is ${Math.round(plan.certain * 100)}% certain.`;
  };
  const board = mountBoard(find("#scripts"), game, broadcasts, say, () => say(describe()));
  draw = board.draw;
  centre = () => ({ x: innerWidth / 2, y: innerHeight / 2, radius: 60 });
  say(describe());
  return new Promise((done) => go.addEventListener("click", () => {
    const plan = voyage(game.board);
    if (typeof plan === "string") say(describe());
    else done(plan);
  }));
}

// Plays the ending with the names and credits in the save. Resolves with the
// player's last choice.
export async function play(saved?: Saved): Promise<number> {
  const names = [...(saved?.team?.people.map((p) => p.name) ?? []), ...NAMES.slice(0, 3)];
  Object.assign(words, { a: names[0], b: names[1], c: names[2] });
  credits = Math.floor(saved?.credits || 52917);
  requestAnimationFrame(frame);
  setSky(CTO);
  count(credits, "credits");
  progress = 0;
  await panel(`
    <div class="big">${wordGlyph("CTO")}</div>
    <h2>CTO</h2>
    <p>This is the last promotion. There is something about the items that nobody has told you.</p>`, "Continue");
  await review(REVEAL, (i) => (progress = i / 12));

  document.body.classList.add("unveiled");
  const digits = credits.toString(6);
  await panel(`
    <h2>Your own writing</h2>
    <p>${WRITING}</p>
    <div class="signs">${[0, 1, 2, 3, 4, 5].map((n) => `<div>${sign(n)}<b>${n}</b></div>`).join("")}</div>
    <div class="big">${numberGlyphs(credits)}</div>
    <p>You have ${amount(credits)} credits. In sixes that is ${digits}, and it has been on your screen the whole time.</p>`, "Continue");

  progress = 0.3;
  const plan = await expedition();
  const beats = [...CROSSING.slice(0, heard(plan.years, CROSSING.length - 2)), ...CROSSING.slice(-2)];
  await review(beats, (i) => {
    words.years = Math.max(1, Math.round((plan.years * (i + 1)) / (beats.length + 1)));
    count(beats[i].signals!, "signals this year");
    progress = 0.3 + (0.4 * i) / beats.length;
  });

  words.landing = plan.certain >= 0.8 ? LANDINGS.good : plan.certain >= 0.6 ? LANDINGS.fair : LANDINGS.poor;
  const choice = await review(ARRIVAL, (i) => {
    count(0, "signals this year");
    progress = 0.7 + (0.3 * i) / ARRIVAL.length;
  });

  progress = 1;
  const films = new Map([...broadcasts, ...ARRIVAL.map((b) => b.item)].map((b) => [b.source, b]));
  const inOrder = [...films.values()].sort((a, b) => a.year - b.year);
  words.first = inOrder[0].year;
  words.last = inOrder.at(-1)!.year;
  const list = inOrder.map((b) => `<li><a href="${b.source}" target="_blank" rel="noreferrer">${b.title}</a>, ${b.year}</li>`);
  await panel(`
    <h2 class="closing">${fill(ARRIVAL.at(-1)!.replies[choice])}</h2>
    <p>${fill(THANKS)}</p>
    <ul>${list.join("")}</ul>`, "Return to your desk");
  return choice;
}

function frame() {
  draw();
  const at = centre();
  drawField(field, at.radius ? at : { x: innerWidth / 2, y: innerHeight / 2, radius: 60 }, progress);
  requestAnimationFrame(frame);
}
