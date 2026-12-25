// The item in the middle: a ring to tune it and three answers.
// Drag the ring, or focus it and use the arrow keys. Answer with a click or 1 to 3.

import type { Reviewing } from "../core/ending";
import type { Broadcast } from "../data/broadcast";
import { fitCanvas, lobe, traceLobe } from "./shape";
import { Sound } from "./sound";

const TICKS = 36;
const KEY_DEGREES = 4;
const NOISE_SIZE = 160;
const RAD = Math.PI / 180;

export function mountReview(
  root: HTMLElement,
  review: Reviewing,
  broadcasts: Broadcast[],
  onAnswer: (right: boolean) => void,
  say: (text: string) => void,
) {
  root.innerHTML = `
    <div class="ring" role="slider" tabindex="0" aria-label="Tune" aria-valuemin="0" aria-valuemax="359">
      <canvas aria-hidden="true"></canvas>
    </div>
    <p class="transcript" data-transcript></p>
    <h2 data-ask></h2>
    <div class="answers">
      ${[0, 1, 2].map((i) => `<button type="button" data-option="${i}"><kbd>${i + 1}</kbd><span></span></button>`).join("")}
    </div>
    <button type="button" class="quiet" data-sound aria-pressed="true">Sound on</button>`;

  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const ring = find(".ring");
  const canvas = find<HTMLCanvasElement>("canvas");
  const ask = find("[data-ask]");
  const transcript = find("[data-transcript]");
  const buttons = [...root.querySelectorAll<HTMLButtonElement>("[data-option]")];
  const soundButton = find<HTMLButtonElement>("[data-sound]");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const sound = new Sound();
  const pictures = new Map<string, HTMLImageElement | HTMLVideoElement>();

  let dial = 0;
  let shownAsset = -1;

  const url = (b: Broadcast) => `${import.meta.env.BASE_URL}broadcasts/${b.file}`;
  const current = () => broadcasts[review.asset];

  function pictureFor(b: Broadcast): HTMLImageElement | HTMLVideoElement {
    let picture = pictures.get(b.id);
    if (!picture) {
      if (b.kind === "moving") {
        picture = document.createElement("video");
        picture.muted = picture.loop = picture.playsInline = true;
        picture.preload = "auto";
      } else {
        picture = new Image();
      }
      picture.src = url(b);
      pictures.set(b.id, picture);
    }
    return picture;
  }

  function stopVideos() {
    for (const picture of pictures.values()) {
      if (picture instanceof HTMLVideoElement) picture.pause();
    }
  }

  function refresh() {
    const clarity = review.clarity(dial);
    ring.setAttribute("aria-valuenow", String(Math.round(dial)));
    ring.setAttribute("aria-valuetext", `Clarity ${Math.floor(clarity * 100)} percent`);
    ring.classList.toggle("clear", clarity === 1);
    transcript.style.opacity = String(clarity ** 2);
    sound.mix(clarity);
  }

  function showItem() {
    const b = current();
    ask.textContent = review.current.ask;
    buttons.forEach((button, i) => {
      button.querySelector("span")!.textContent = review.current.options[i];
    });
    transcript.textContent = b.transcript ?? "";
    stopVideos();
    if (b.kind === "still" || b.kind === "moving") {
      const picture = pictureFor(b);
      // With reduced motion a film stays on its first frame.
      if (picture instanceof HTMLVideoElement && !still.matches) picture.play().catch(() => {});
    }
    void sound.play(b.kind === "sound" ? url(b) : undefined);
    shownAsset = review.asset;
    refresh();
  }

  function answer(option: number) {
    sound.wake();
    const result = review.answer(dial, option);
    if (result === "unclear") {
      say("The item is not clear yet. Keep turning the ring.");
      return;
    }
    say(result === "right" ? "Filed. Thank you." : "That was not the expected answer. It has been noted.");
    onAnswer(result === "right");
    showItem();
  }

  function turn(degrees: number) {
    dial = (((dial + degrees) % 360) + 360) % 360;
    refresh();
  }

  // Dragging turns the ring by the angle the pointer travels around the centre.
  let lastAngle: number | null = null;
  const angleOf = (event: PointerEvent) => {
    const box = ring.getBoundingClientRect();
    return Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) / RAD;
  };
  ring.addEventListener("pointerdown", (event) => {
    sound.wake();
    ring.setPointerCapture(event.pointerId);
    lastAngle = angleOf(event);
  });
  ring.addEventListener("pointermove", (event) => {
    if (lastAngle === null) return;
    const angle = angleOf(event);
    turn(((angle - lastAngle + 540) % 360) - 180);
    lastAngle = angle;
  });
  for (const type of ["pointerup", "pointercancel"] as const) {
    ring.addEventListener(type, () => (lastAngle = null));
  }
  ring.addEventListener("keydown", (event) => {
    const way = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
    if (!way) return;
    event.preventDefault();
    sound.wake();
    turn(way * KEY_DEGREES);
  });

  buttons.forEach((button, i) => button.addEventListener("click", () => answer(i)));
  addEventListener("keydown", (event) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (document.querySelector("dialog[open]") || root.offsetParent === null || root.inert) return;
    if (["1", "2", "3"].includes(event.key)) answer(Number(event.key) - 1);
  });
  soundButton.addEventListener("click", () => {
    sound.wake();
    sound.on = !sound.on;
    soundButton.textContent = sound.on ? "Sound on" : "Sound off";
    soundButton.setAttribute("aria-pressed", String(sound.on));
    refresh();
  });

  const noise = document.createElement("canvas");
  noise.width = noise.height = NOISE_SIZE;
  const noisePen = noise.getContext("2d")!;
  const grain = noisePen.createImageData(NOISE_SIZE, NOISE_SIZE);
  function makeNoise() {
    for (let i = 0; i < grain.data.length; i += 4) {
      const v = Math.random() * 255;
      grain.data[i] = v;
      grain.data[i + 1] = v * 0.92;
      grain.data[i + 2] = v;
      grain.data[i + 3] = 255;
    }
    noisePen.putImageData(grain, 0, 0);
  }
  makeNoise();

  function drawPicture(pen: CanvasRenderingContext2D, size: number, radius: number, clarity: number) {
    const picture = pictureFor(current());
    const isVideo = picture instanceof HTMLVideoElement;
    if (isVideo ? picture.readyState < 2 : !picture.complete) return;
    const fullWidth = isVideo ? picture.videoWidth : picture.naturalWidth;
    const fullHeight = isVideo ? picture.videoHeight : picture.naturalHeight;
    if (!fullWidth) return;
    // Cover the opening, keeping the picture's proportions.
    const scale = (radius * 2.2) / Math.min(fullWidth, fullHeight);
    const width = fullWidth * scale;
    const height = fullHeight * scale;
    const x = (size - width) / 2;
    const y = (size - height) / 2;
    if (clarity === 1) {
      pen.drawImage(picture, x, y, width, height);
      return;
    }
    // A mistuned picture slips sideways in bands.
    const bands = 36;
    const slip = (1 - clarity) * 90;
    const time = still.matches ? 0 : performance.now() / 700;
    for (let i = 0; i < bands; i++) {
      const shift = Math.sin(i * 1.7 + time) * Math.sin(i * 0.31 - time * 0.6) * slip;
      pen.drawImage(
        picture,
        0, (i / bands) * fullHeight, fullWidth, fullHeight / bands,
        x + shift, y + (i / bands) * height, width, height / bands + 1,
      );
    }
  }

  function drawSound(pen: CanvasRenderingContext2D, centre: number, radius: number, colour: string) {
    pen.strokeStyle = colour;
    pen.lineWidth = 2;
    for (const [base, reach] of [[0.32, 0.5], [0.55, 0.65], [0.78, 0.5]]) {
      pen.beginPath();
      for (let i = 0; i <= 180; i++) {
        const angle = (i / 180) * Math.PI * 2;
        // Runs out and back along the wave, so the ring closes without a step.
        const wave = sound.wave(i < 90 ? i / 90 : (180 - i) / 90);
        const r = lobe(angle, radius * (base + wave * reach * 0.5), 0.07, -Math.PI / 2);
        pen.lineTo(centre + Math.cos(angle) * r, centre + Math.sin(angle) * r);
      }
      pen.stroke();
    }
  }

  function draw() {
    if (shownAsset !== review.asset) showItem();
    const size = canvas.clientWidth;
    if (size === 0) return;
    const pen = fitCanvas(canvas);
    const styles = getComputedStyle(ring);
    const ink = styles.getPropertyValue("--ink");
    const signal = styles.getPropertyValue("--signal");
    const centre = size / 2;
    const radius = size * 0.375;
    const clarity = review.clarity(dial);
    pen.clearRect(0, 0, size, size);

    pen.save();
    pen.beginPath();
    traceLobe(pen, centre, centre, radius, 0.07, -Math.PI / 2);
    pen.fillStyle = styles.getPropertyValue("--void");
    pen.fill();
    pen.clip();
    if (current().kind === "still" || current().kind === "moving") drawPicture(pen, size, radius, clarity);
    else drawSound(pen, centre, radius, styles.getPropertyValue("--wave"));
    if (clarity < 1) {
      if (!still.matches) makeNoise();
      pen.globalAlpha = 0.12 + 0.88 * (1 - clarity) ** 1.3;
      pen.imageSmoothingEnabled = false;
      pen.drawImage(noise, centre - radius * 1.1, centre - radius * 1.1, radius * 2.2, radius * 2.2);
    }
    pen.restore();

    if (ring.matches(":focus-visible")) {
      pen.beginPath();
      traceLobe(pen, centre, centre, radius * 1.24, 0.07, -Math.PI / 2);
      pen.strokeStyle = styles.getPropertyValue("--leaf");
      pen.lineWidth = 3;
      pen.stroke();
    }

    // The tuning ring turns with the dial. One tick in six is long.
    pen.lineCap = "round";
    for (let i = 0; i < TICKS; i++) {
      const angle = ((i / TICKS) * 360 + dial) * RAD - Math.PI / 2;
      const inner = lobe(angle, radius * 1.09, 0.07, -Math.PI / 2);
      const long = i % 6 === 0;
      const outer = inner + size * (long ? 0.045 : 0.022);
      pen.beginPath();
      pen.moveTo(centre + Math.cos(angle) * inner, centre + Math.sin(angle) * inner);
      pen.lineTo(centre + Math.cos(angle) * outer, centre + Math.sin(angle) * outer);
      pen.strokeStyle = clarity === 1 ? signal : ink;
      pen.lineWidth = long ? 4 : 2;
      pen.stroke();
    }
  }

  // Where the background rings should be centred, in page pixels.
  function centre() {
    const box = ring.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2, radius: box.width * 0.375 };
  }

  // For screens that are thrown away.
  function stop() {
    stopVideos();
    sound.close();
  }

  return { draw, centre, stop };
}
