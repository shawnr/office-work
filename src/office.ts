import "@fontsource-variable/museomoderno";
import "@fontsource/kodchasan/500.css";
import "@fontsource/kodchasan/700.css";
import "./style.css";
import { arrived } from "./core/arrivals";
import { CTO, DIRECTOR, MANAGER, RANKS, rankProgress, SVP, VP } from "./core/career";
import { Findings } from "./core/findings";
import { Game } from "./core/game";
import { Review } from "./core/review";
import { save } from "./core/save";
import { SCRIPTS, type Kind } from "./core/scripts";
import { CLAIMS, FOLLOW_UPS } from "./data/findings";
import { TECHS } from "./data/projects";
import { broadcasts } from "./data/broadcasts";
import { saved, store } from "./store";
import { mountBoard } from "./ui/board";
import { drawField } from "./ui/field";
import { numberGlyphs, wordGlyph } from "./ui/glyph";
import { lobePath } from "./ui/shape";
import { mountKnown } from "./ui/known";
import { setSky } from "./ui/mood";
import { mountMarket } from "./ui/market";
import { mountPeople } from "./ui/people";
import { mountProjects } from "./ui/projects";
import { mountResearch } from "./ui/research";
import { growSkin } from "./ui/modal";
import { reveal } from "./ui/reveal";
import { mountReview } from "./ui/review";
import { mountVisitor } from "./ui/visitor";
import { amount, duration } from "./ui/text";

const AWAY_AFTER = 5; // seconds without a frame before time counts as away
const REPORT_AFTER = 300; // seconds away before we show a report
const SAVE_EVERY = 10;
const READING = 6000; // milliseconds to leave a message up before a visitor speaks

// Each view, and the rank that opens it.
const VIEWS: [name: string, rank: number][] = [
  ["Review", 0], ["People", MANAGER], ["Projects", DIRECTOR], ["Market", VP], ["Research", SVP], ["Scripts", 1],
];

document.querySelector("#app")!.innerHTML = `
  <canvas id="field" aria-hidden="true"></canvas>
  <header>
    <div class="rank"><span data-rank-glyph></span><h1 data-rank></h1></div>
    <div class="credits"><strong data-credits></strong><span>credits</span><span class="numerals" data-numerals></span></div>
  </header>
  <main>
    <section id="review" aria-label="Review"></section>
    <section id="people" aria-label="People"></section>
    <section id="projects" aria-label="Projects"></section>
    <section id="market" aria-label="Market"></section>
    <section id="research" aria-label="Research"></section>
    <section id="scripts" aria-label="Scripts"></section>
  </main>
  <nav aria-label="Views">
    ${VIEWS.map(([name]) =>
      `<button type="button" data-view="${name.toLowerCase()}" hidden>${wordGlyph(name)}<span>${name}</span><b data-badge hidden></b></button>`).join("")}
  </nav>
  <div class="foot"><p id="message" role="status"></p><button type="button" id="visitor" hidden></button></div>
  <dialog id="news"></dialog>`;

const find = <T extends Element>(selector: string) => document.querySelector<T>(selector)!;
const dialog = find<HTMLDialogElement>("#news"); // a visitor brings their own
growSkin(dialog).innerHTML = `
    <svg class="rings" viewBox="-200 -200 400 400" aria-hidden="true">${Array.from({ length: 9 }, (_, i) =>
      `<path pathLength="1" style="--i:${i}" d="${lobePath(66 + i * 15, 0.09, -Math.PI / 2 + i * 0.05)}"/>`).join("")}</svg>
    <div data-dialog-glyph></div>
    <h2></h2>
    <p></p>
    <ul data-new></ul>
    <form method="dialog"><button class="main">Continue</button></form>`;
const field = find<HTMLCanvasElement>("#field");
const message = find<HTMLElement>("#message");

const game = new Game(saved);
let canSave = true;
let spoken = 0; // when the message last changed
if (game.ended !== undefined) document.body.classList.add("unveiled");

function say(text: string) {
  message.textContent = text;
  spoken = Date.now();
}

function persist() {
  const worked = save(store, game.save(Date.now()));
  if (!worked && canSave) say("Your progress cannot be saved in this browser.");
  canSave = worked;
}

// Dialogs wait their turn, in case a report and a promotion land together.
type News = { title: string; text: string; promotion?: boolean; scripts?: Kind[] };
const waiting: News[] = [];
function announce(news: News) {
  waiting.push(news);
  if (!dialog.open) showNext();
}
function showNext() {
  const next = waiting.shift();
  if (!next) return;
  find("[data-dialog-glyph]").innerHTML = wordGlyph(next.title);
  dialog.querySelector("h2")!.textContent = next.title;
  dialog.classList.toggle("promotion", !!next.promotion);
  find("[data-new]").innerHTML = (next.scripts ?? [])
    .map((kind) => `<li>${wordGlyph(SCRIPTS[kind].name)}<span>${SCRIPTS[kind].name}</span></li>`).join("");
  dialog.showModal();
  reveal(dialog.querySelector("p")!, next.text);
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
  button.addEventListener("click", () => {
    board.cancelPick();
    showView(button.dataset.view!);
  });
}

const findings = new Findings(broadcasts.map((b) => b.id), FOLLOW_UPS, game.findings);
const items = new Review(
  Math.random,
  broadcasts.map((b) => b.questions),
  broadcasts.map((b) => game.answered[b.id] ?? 0),
  arrived(broadcasts, game.merit),
  broadcasts.map((b) => b.kind),
  findings,
);
const review = mountReview(
  find("#review"),
  items,
  broadcasts,
  (accepted, id) => {
    const { learned, disagreed } = items;
    if (learned) say(`${learned.before ? "Corrected. We now know this:" : "Added to what we know:"} ${CLAIMS[learned.claim]}`);
    else if (disagreed) say("That does not agree with what we know. It has been noted.");
    known.draw();
    game.findings = findings.save();
    game.reviewed(accepted, id);
    items.arrived = arrived(broadcasts, game.merit);
    persist();
  },
  say,
);
const known = mountKnown(find("#review"), findings);
const board = mountBoard(find("#scripts"), game, broadcasts, say, persist);
const people = mountPeople(find("#people"), game, (person) => {
  showView("people");
  say(`Choose a Script for ${person.name} to sit with.`);
  // On a small screen the board is its own view, so go there and come back.
  const small = find<HTMLElement>("#scripts").offsetParent === null;
  if (small) showView("scripts");
  else find<HTMLElement>(".node .body")?.focus();
  board.pick((node) => {
    if (node) {
      const { before, after } = game.seat(person, node.id);
      const change = after > before * 1.01
        ? `Your board now earns ${amount(after * 60)} credits a minute, up from ${amount(before * 60)}.`
        : after < before * 0.99
          ? `Your board now earns ${amount(after * 60)} credits a minute, down from ${amount(before * 60)}.`
          : `Your board still earns ${amount(after * 60)} credits a minute. Another Script is slower.`;
      say(`${person.name} now sits with ${SCRIPTS[node.kind].name}. ${person.away > 0 ? "They start when they are back." : change}`);
      persist();
    } else say(`${person.name} stays put.`);
    if (small) showView("people");
  });
}, say, persist, () => visitor.open());

const change = () => persist();
const projects = mountProjects(find("#projects"), game, say, change);
const market = mountMarket(find("#market"), game, say, change);
const research = mountResearch(find("#research"), game, say, change);
game.onNews = say;
const visitor = mountVisitor(find("#visitor"), game, change);

game.onPromotion = (rank) => {
  if (rank === CTO) {
    // Starting again from the save opens the ending. See main.ts.
    persist();
    location.reload();
    return;
  }
  const { title, note, unlocks } = RANKS[rank];
  announce({ title, text: note, promotion: true, scripts: unlocks });
  const opened = VIEWS.find(([name, at]) => at === rank && name !== "Scripts");
  if (opened) showView(opened[0].toLowerCase());
  persist();
};

let drawn = "";
function drawHeader() {
  const rank = RANKS[game.rank].title;
  const centre = review.centre();
  // The last promotion comes from new technology and not from merit.
  const climbed = game.rank === SVP ? game.techs.length / TECHS.length : rankProgress(game.merit);
  const progress = Math.floor(climbed * 72) / 72;
  const waiting = game.team ? game.team.requests.length + (game.visitor ? 1 : 0) : 0;
  const key = [game.filed + game.errors === 0, waiting, rank, amount(game.credits), progress, innerWidth, innerHeight, Math.round(centre.x), Math.round(centre.y), document.body.dataset.view].join();
  if (key === drawn) return;
  drawn = key;
  // Nothing but the first item, until it has been answered.
  document.body.classList.toggle("new", game.filed + game.errors === 0);
  document.body.classList.toggle("scripted", game.rank >= 1);
  for (const [name, at] of VIEWS) find<HTMLElement>(`nav [data-view=${name.toLowerCase()}]`).hidden = game.rank < at;
  find<HTMLElement>("nav").hidden = game.rank < 1;
  document.body.classList.toggle("managed", game.rank >= MANAGER);
  setSky(game.rank);
  const badge = find<HTMLElement>("nav [data-view=people] [data-badge]");
  badge.hidden = waiting === 0;
  badge.textContent = String(waiting);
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
    announce({
      title: "While you were away",
      text: `Your Scripts filed ${amount(away.filed)} items in ${duration(away.seconds)} and earned ${amount(away.credits)} credits.`,
    });
  }
}

showView("review");
if (saved?.seen) reportAway((Date.now() - saved.seen) / 1000);
say(game.ended === undefined ? RANKS[game.rank].note : "Your desk is as you left it.");
if (game.team && !saved?.team) {
  announce({ title: "Your people", text: RANKS[MANAGER].note });
  showView("people");
}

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
  people.draw();
  projects.draw();
  market.draw();
  research.draw();
  // A visitor waits for the message to be read.
  visitor.draw(Date.now() - spoken > READING && !dialog.open);
  drawHeader();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
addEventListener("pagehide", persist);
