// The room at the back. Six things, and the last one needs all the others.

import type { Game } from "../core/game";
import { TECHS } from "../data/projects";
import { wordGlyph } from "./glyph";
import { lobePath } from "./shape";
import { amount } from "./text";

export function mountResearch(root: HTMLElement, game: Game, say: (text: string) => void, onChange: () => void) {
  root.innerHTML = `
    <div class="techs" role="group" aria-label="New technology">${TECHS.map((tech) => `
      <button type="button" class="pod tech" data-tech="${tech.id}">
        <svg viewBox="-42 -42 84 84" aria-hidden="true">${[36, 29, 22].map((r) => `<path class="outline" d="${lobePath(r)}"/>`).join("")}</svg>
        ${wordGlyph(tech.name)}
        <strong>${tech.name}</strong><small></small>
      </button>`).join("")}</div>
    <div class="details"><p></p><button type="button"></button></div>`;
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
      words.innerHTML = `<strong>${tech.name}</strong> ${tech.does}`;
      acquire.hidden = game.has(tech.id);
      acquire.textContent = `Turn it on for ${amount(game.techPrice(tech))}`;
      acquire.setAttribute("aria-disabled", String(!game.canResearch(tech)));
    },
  };
}
