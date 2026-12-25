// Review screen: drag the dial or use the arrow keys to tune, then click a
// label or press its number to file.

import { titleFor } from "../core/career";
import { DIAL_MAX, LABELS, type Result, type Work } from "../core/work";

const MESSAGES: Record<Result, string> = {
  unclear: "Item is not clear. Keep tuning.",
  wrong: "Misfiled. This has been noted.",
  filed: "Filed. Thank you.",
  promoted: "Congratulations on your new role.",
};

const WAVE_STEP = 4;

// Each label has its own wave shape, returned as -1..1.
function shape(label: number, x: number, time: number): number {
  const t = (x + time * 30) / 20;
  if (label === 0) return Math.sin(t) > 0.8 ? 1 : 0;
  if (label === 1) return Math.sin(t / 3);
  if (label === 2) return (Math.sin(t) + Math.sin(t * 1.5)) / 2;
  return 0;
}

export function mountReview(root: HTMLElement, work: Work, onProgress: () => boolean) {
  root.innerHTML = `
    <section class="window" aria-label="Item review">
      <header><span data-title></span><span data-count></span></header>
      <canvas aria-hidden="true"></canvas>
      <label class="dial">Tune
        <input type="range" min="0" max="${DIAL_MAX}" step="5" value="0" />
      </label>
      <p class="clarity" data-clarity></p>
      <div class="labels">
        ${LABELS.map((name, i) => `<button type="button" data-label="${i}"><kbd>${i + 1}</kbd> ${name}</button>`).join("")}
      </div>
      <footer role="status" data-message>Tune the item. Then file it under a label.</footer>
    </section>`;

  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const title = find("[data-title]");
  const count = find("[data-count]");
  const clarityText = find("[data-clarity]");
  const message = find("[data-message]");
  const dial = find<HTMLInputElement>("input");
  const canvas = find<HTMLCanvasElement>("canvas");
  const pen = canvas.getContext("2d")!;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  function refresh() {
    title.textContent = titleFor(work.reviews);
    count.textContent = `Filed: ${work.reviews.toLocaleString()}`;
    clarityText.textContent = `Clarity ${Math.floor(work.clarity(dial.valueAsNumber) * 100)}%`;
  }

  function file(label: number) {
    const result = work.file(dial.valueAsNumber, label);
    message.textContent = MESSAGES[result];
    if (result !== "unclear" && !onProgress()) {
      message.textContent += " Your progress could not be saved in this browser.";
    }
    refresh();
  }

  function draw(time: number) {
    const ratio = devicePixelRatio;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.clearRect(0, 0, width, height);
    pen.strokeStyle = getComputedStyle(canvas).color;
    pen.lineWidth = 2;

    const clarity = work.clarity(dial.valueAsNumber);
    const seconds = reducedMotion.matches ? 0 : time / 1000;
    pen.beginPath();
    for (let x = 0; x <= width + WAVE_STEP; x += WAVE_STEP) {
      // With reduced motion the static is a fixed pattern that doesn't flicker.
      const noise = reducedMotion.matches ? Math.sin(x * x) : Math.random() * 2 - 1;
      const level = shape(work.item.label, x, seconds) * clarity + noise * (1 - clarity);
      pen.lineTo(x, height / 2 - level * height * 0.4);
    }
    pen.stroke();
    requestAnimationFrame(draw);
  }

  dial.addEventListener("input", refresh);
  for (const button of root.querySelectorAll<HTMLButtonElement>("[data-label]")) {
    button.addEventListener("click", () => file(Number(button.dataset.label)));
  }
  addEventListener("keydown", (event) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    const label = Number(event.key) - 1;
    if (label in LABELS) file(label);
  });

  dial.focus();
  refresh();
  requestAnimationFrame(draw);
}
