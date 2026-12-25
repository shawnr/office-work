// The room at the back. Six things, and the last one needs all the others.

import type { Game } from "../core/game";
import { TECHS } from "../data/projects";
import { wordGlyph } from "./glyph";
import { lobePath } from "./shape";
import { amount } from "./text";

// A small drawing for each, made from the same lobes as everything else.
const at = (x: number, y: number, r: number) => `<path d="${lobePath(r)}" transform="translate(${x} ${y})"/>`;
const DRAWINGS: Record<string, string> = {
  ear: [6, 12, 18, 24].map((r, i) => at(8 - i * 3.5, 6 - i * 2, r)).join(""),
  walls: `<path d="M-15 -11V19M-7.5 -17V21M0 -20V22M7.5 -17V21M15 -11V19" stroke-dasharray="1 4.5"/>`,
  broker: `<path d="M0 -11L-13 12H13Z"/>${at(0, -13, 7)}${at(-14, 12, 7)}${at(14, 12, 7)}`,
  jar: `${at(0, 2, 20)}<path d="M-19 6Q-9 1 0 6T19 6"/>${at(-6, 13, 3.5)}${at(5, 14, 3.5)}`,
  opinion: `${at(-8, 2, 14)}${at(8, 2, 14)}`,
  way: `${at(0, 0, 5)}${[0, 60, 120, 180, 240, 300].map((turn) => `<path d="M0 -11V-${turn === 60 ? 40 : 22}" transform="rotate(${turn})"/>`).join("")}`,
};

export function mountResearch(root: HTMLElement, game: Game, say: (text: string) => void, onChange: () => void) {
  root.innerHTML = `
    <div class="techs" role="group" aria-label="New technology">${TECHS.map((tech) => `
      <button type="button" class="pod tech" data-tech="${tech.id}">
        <svg viewBox="-42 -42 84 84" aria-hidden="true"><path class="outline" d="${lobePath(36)}"/>${DRAWINGS[tech.id]}</svg>
        <strong>${tech.name}</strong><small></small>
      </button>`).join("")}</div>
    <div class="details"><p></p><button type="button" class="main"></button></div>`;
  const buttons = [...root.querySelectorAll<HTMLButtonElement>(".tech")];
  const words = root.querySelector<HTMLElement>(".details p")!;
  const acquire = root.querySelector<HTMLButtonElement>(".details button")!;
  let selected = 0;
  let key = "";

  buttons.forEach((button, i) => button.addEventListener("click", () => (selected = i)));
  acquire.addEventListener("click", () => {
    const tech = TECHS[selected];
    if (game.has(tech.id)) return;
    if (!game.research(tech)) {
      say(game.credits < game.techPrice(tech) ? "It costs more than you have." : "It is not ready. It is waiting for the others.");
      return;
    }
    say(`${tech.name} is on. It hums a little.`);
    onChange();
  });

  return {
    draw() {
      if (root.offsetParent === null) return;
      const tech = TECHS[selected];
      const now = [selected, game.techs.length, ...TECHS.map((t) => game.canResearch(t))].join();
      if (now === key) return;
      key = now;
      buttons.forEach((button, i) => {
        const owned = game.has(TECHS[i].id);
        button.classList.toggle("owned", owned);
        button.classList.toggle("ready", game.canResearch(TECHS[i]));
        button.setAttribute("aria-pressed", String(i === selected));
        button.querySelector("small")!.textContent = owned ? "On" : amount(game.techPrice(TECHS[i]));
      });
      words.innerHTML = `${wordGlyph(tech.name)}<strong>${tech.name}</strong> ${tech.does}`;
      acquire.hidden = game.has(tech.id);
      acquire.textContent = `Turn it on for ${amount(game.techPrice(tech))}`;
      acquire.setAttribute("aria-disabled", String(!game.canResearch(tech)));
    },
  };
}
