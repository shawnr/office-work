// The three buyers. The shape has one lobe for each, as long as their price,
// and the prices they paid before spread out behind it like rings.

import type { Game } from "../core/game";
import { HISTORY } from "../core/market";
import { BUYERS } from "../data/projects";
import { fitCanvas } from "./shape";

const ANGLES = [-Math.PI / 2, Math.PI / 6, (Math.PI * 5) / 6];

export function mountMarket(root: HTMLElement, game: Game, say: (text: string) => void, onChange: () => void) {
  root.innerHTML = `
    <div class="prices"><canvas aria-hidden="true"></canvas>${BUYERS.map((_, i) => `<b class="price" data-arm="${i}"></b>`).join("")}</div>
    <div class="buyers" role="group" aria-label="Who to sell to">${BUYERS.map(({ name }) =>
      `<button type="button"><strong>${name}</strong><small></small></button>`).join("")}</div>
    <p class="lead" data-wants></p>`;
  const canvas = root.querySelector("canvas")!;
  const labels = [...root.querySelectorAll<HTMLElement>(".price")];
  const buttons = [...root.querySelectorAll<HTMLButtonElement>(".buyers button")];
  const wants = root.querySelector<HTMLElement>("[data-wants]")!;

  function choose(i: number) {
    if (game.has("broker")) return say("The broker would rather do this alone.");
    game.market!.buyer = i;
    say(`Everything now goes to ${BUYERS[i].name}.`);
    onChange();
  }
  buttons.forEach((button, i) => button.addEventListener("click", () => choose(i)));
  // The shape itself can be pressed too.
  canvas.addEventListener("click", (event) => {
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    const near = ANGLES.map((arm) => x * Math.cos(arm) + y * Math.sin(arm));
    choose(near.indexOf(Math.max(...near)));
  });

  function reach(prices: number[], angle: number): number {
    return 0.3 + ANGLES.reduce((sum, arm, i) => sum + prices[i] * Math.max(0, Math.cos(angle - arm)) ** 2.4, 0);
  }

  function draw() {
    const { market } = game;
    if (!market || root.offsetParent === null) return;
    const size = canvas.clientWidth;
    const pen = fitCanvas(canvas);
    const styles = getComputedStyle(canvas);
    const signal = styles.getPropertyValue("--signal");
    const prices = [0, 1, 2].map((i) => market.price(i));
    const unit = size * 0.24;
    pen.clearRect(0, 0, size, size);

    const trace = (at: number[], grow: number) => {
      pen.beginPath();
      for (let i = 0; i < 120; i++) {
        const angle = (i / 120) * Math.PI * 2;
        const r = reach(at, angle) * unit * grow;
        pen.lineTo(size / 2 + Math.cos(angle) * r, size / 2 + Math.sin(angle) * r);
      }
      pen.closePath();
    };
    const count = market.history[0].length;
    for (let i = 0; i < count; i += 3) {
      const age = (count - i) / HISTORY;
      trace(market.history.map((line) => line[i]), 1 + age * 0.55);
      pen.strokeStyle = signal;
      pen.globalAlpha = 0.5 * (1 - age);
      pen.lineWidth = 1.5;
      pen.stroke();
    }
    pen.globalAlpha = 1;
    trace(prices, 1);
    pen.fillStyle = styles.getPropertyValue("--shell");
    pen.fill();
    pen.save();
    pen.clip();
    // The chosen buyer's lobe is lit.
    const arm = ANGLES[market.buyer];
    const glow = pen.createRadialGradient(
      size / 2 + Math.cos(arm) * unit, size / 2 + Math.sin(arm) * unit, 0,
      size / 2 + Math.cos(arm) * unit, size / 2 + Math.sin(arm) * unit, unit * 1.1,
    );
    glow.addColorStop(0, styles.getPropertyValue("--leaf-light"));
    glow.addColorStop(1, styles.getPropertyValue("--shell"));
    pen.fillStyle = glow;
    pen.fillRect(0, 0, size, size);
    pen.restore();
    pen.strokeStyle = styles.getPropertyValue("--ink");
    pen.lineWidth = 2.5;
    pen.stroke();

    labels.forEach((label, i) => {
      const r = (0.3 + prices[i]) * unit * 0.66;
      label.style.transform = `translate(-50%, -50%) translate(${Math.cos(ANGLES[i]) * r}px, ${Math.sin(ANGLES[i]) * r}px)`;
      const text = `×${prices[i].toFixed(2)}`;
      if (label.textContent !== text) label.textContent = text;
      buttons[i].setAttribute("aria-pressed", String(i === market.buyer));
      const full = market.full[i];
      const state = full > 0.75 ? "has had enough" : full > 0.35 ? "is getting full" : full > 0.05 ? "is hungry" : "is starving";
      const small = buttons[i].querySelector("small")!;
      if (small.textContent !== state) small.textContent = state;
    });
    const text = BUYERS[market.buyer].wants;
    if (wants.textContent !== text) wants.textContent = text;
  }

  return { draw };
}
