// A dialog with no box. Its skin is drawn around whatever is inside, with three
// lobes and rings that spread out behind it, and it breathes while it is open.

const RINGS = 5;
const RING_GAP = 15; // pixels
const FRAME = 45; // milliseconds between drawings. It breathes slowly, and phones have batteries
const BEND = 2.7; // 2 is an ellipse, and more is fuller in the corners
const still = matchMedia("(prefers-reduced-motion: reduce)");
let skins = 0;

// Three lobes, one at the top, stretched to fill width by height.
export function skinPath(width: number, height: number, grow = 0, time = 0): string {
  const points = Array.from({ length: 90 }, (_, i) => {
    const angle = (i / 90) * Math.PI * 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const full = (Math.abs(cos) ** BEND + Math.abs(sin) ** BEND) ** (-1 / BEND);
    const lobes = 1 + 0.035 * Math.cos(3 * (angle + Math.PI / 2)) + 0.008 * Math.sin(2 * angle + time) + 0.006 * Math.sin(5 * angle - time * 0.7);
    const r = (full * lobes) / 1.035;
    return `${((width / 2 + grow) * cos * r).toFixed(1)} ${((height / 2 + grow) * sin * r).toFixed(1)}`;
  });
  return `M${points.join("L")}Z`;
}

// Returns the element to put the contents in.
export function growSkin(dialog: HTMLDialogElement): HTMLElement {
  const id = `skin-${skins++}`;
  dialog.innerHTML = `
    <svg class="skin" aria-hidden="true">
      <defs><radialGradient id="${id}" cx="0.5" cy="0.3" r="0.8"><stop offset="0.35" class="near"/><stop offset="1" class="far"/></radialGradient></defs>
      ${Array.from({ length: RINGS }, (_, i) => `<path class="wave" style="--i:${RINGS - i}"/>`).join("")}
      <path class="body" fill="url(#${id})"/><path class="seam"/>
    </svg>
    <div class="inside"></div>`;
  const waves = [...dialog.querySelectorAll(".wave")];
  const body = dialog.querySelector(".body")!;
  const seam = dialog.querySelector(".seam")!;
  let frame = 0;
  let drawn = 0;
  function draw(now: number) {
    if (!dialog.open) return;
    frame = requestAnimationFrame(draw);
    if (now - drawn < FRAME) return;
    drawn = now;
    const { offsetWidth: width, offsetHeight: height } = dialog;
    const time = still.matches ? 0 : now / 900;
    body.setAttribute("d", skinPath(width, height, 0, time));
    seam.setAttribute("d", skinPath(width, height, -7, time));
    waves.forEach((wave, i) => wave.setAttribute("d", skinPath(width, height, (RINGS - i) * RING_GAP, time - (RINGS - i) * 0.6)));
  }
  const open = dialog.showModal.bind(dialog);
  dialog.showModal = () => {
    open();
    cancelAnimationFrame(frame); // from last time, if it closed a moment ago
    drawn = 0;
    draw(performance.now());
  };
  return dialog.querySelector<HTMLElement>(".inside")!;
}
