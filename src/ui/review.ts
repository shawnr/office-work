// The item in the middle: a ring to tune it and three answers.
// Drag the ring, or focus it and use the arrow keys. Answer with a click or 1 to 3.
// Some questions put the answers on the picture, where they can be tapped too.

import type { Reviewing } from "../core/ending";
import { hasPicture, type Broadcast } from "../data/broadcast";
import { fly } from "./fly";
import { numberGlyphs } from "./glyph";
import "./media.css";
import { drawCode, drawMarks, drawRecord, drawSent, drawVoice, markAt, type Frame } from "./media";
import { fitCanvas, lobe, lobePath, traceLobe } from "./shape";
import { reveal } from "./reveal";
import { Sound } from "./sound";

const TICKS = 36;
const KEY_DEGREES = 4;
const NOISE_SIZE = 160;
const RAD = Math.PI / 180;
const KEPT = 6; // pictures held in memory
const OPENING = 0.375; // radius of the opening, as a share of the canvas

export function mountReview(
  root: HTMLElement,
  review: Reviewing,
  broadcasts: Broadcast[],
  onAnswer: (accepted: boolean, id: string) => void,
  say: (text: string) => void,
) {
  root.innerHTML = `
    <div class="ring" role="slider" tabindex="0" aria-label="Tune" aria-valuemin="0" aria-valuemax="359">
      <canvas aria-hidden="true"></canvas>
    </div>
    <p class="transcript" data-transcript></p>
    <h2 data-ask></h2>
    <div class="answers">
      ${[0, 1, 2].map((i) => `<button type="button" data-option="${i}"><kbd>${i + 1}</kbd><i data-art aria-hidden="true"></i><span></span></button>`).join("")}
    </div>
    <button type="button" class="quiet" data-sound aria-pressed="true"><svg viewBox="-12 -12 24 24" aria-hidden="true"><path d="${lobePath(3)}"/><path class="waves" d="M3 -7A8 8 0 0 1 3 7M7 -10A12.5 12.5 0 0 1 7 10"/></svg><span>Sound on</span></button>`;

  const find = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
  const ring = find(".ring");
  const canvas = find<HTMLCanvasElement>("canvas");
  const ask = find("[data-ask]");
  const transcript = find("[data-transcript]");
  const answers = find(".answers");
  const buttons = [...root.querySelectorAll<HTMLButtonElement>("[data-option]")];
  const soundButton = find<HTMLButtonElement>("[data-sound]");
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const sound = new Sound();
  const pictures = new Map<string, HTMLImageElement | HTMLVideoElement>();

  let dial = 0;
  let shownAsset = -1;
  let shownAt = 0;
  let turned = false; // until then the handle sways, to show that it moves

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
      // Phones only allow so many videos at once, so let go of the oldest.
      if (pictures.size > KEPT) {
        const [id, oldest] = pictures.entries().next().value!;
        pictures.delete(id);
        if (oldest instanceof HTMLVideoElement) {
          oldest.pause();
          oldest.removeAttribute("src");
          oldest.load();
        }
      }
    }
    return picture;
  }

  function stopVideos() {
    for (const picture of pictures.values()) {
      if (picture instanceof HTMLVideoElement) picture.pause();
    }
  }

  function refresh(turning = false) {
    const clarity = review.clarity(dial);
    ring.setAttribute("aria-valuenow", String(Math.round(dial)));
    ring.setAttribute("aria-valuetext", `Clarity ${Math.floor(clarity * 100)} percent`);
    ring.classList.toggle("clear", clarity === 1);
    transcript.style.opacity = String(clarity ** 2);
    sound.mix(clarity, turning);
  }

  function showItem() {
    const b = current();
    reveal(ask, review.current.ask);
    const { options, pictures: choices } = review.current;
    const counts = options.every((option) => /^\d+$/.test(option));
    answers.classList.toggle("pictures", !!choices);
    buttons.forEach((button, i) => {
      button.querySelector("span")!.textContent = options[i];
      button.querySelector("kbd")!.hidden = options[i] === String(i + 1); // it would say the same thing twice
      button.querySelector("[data-art]")!.innerHTML = choices
        ? `<img src="${import.meta.env.BASE_URL}broadcasts/thumbs/${choices[i]}.jpg" alt="">`
        : counts ? numberGlyphs(Number(options[i])) : "";
    });
    transcript.textContent = b.transcript ?? "";
    stopVideos();
    if (hasPicture(b.kind)) {
      const picture = pictureFor(b);
      // With reduced motion a film stays on its first frame.
      if (picture instanceof HTMLVideoElement && !still.matches) picture.play().catch(() => {});
    }
    const heard = b.kind === "sound" || b.kind === "record" || b.kind === "code";
    void sound.play(heard ? url(b) : undefined, b.kind === "record");
    shownAsset = review.asset;
    shownAt = performance.now();
    refresh();
  }

  function answer(option: number) {
    const { id } = current();
    const result = review.answer(dial, option);
    if (result === "unclear") {
      say("The item is not clear yet. Keep turning the ring.");
      return;
    }
    const accepted = result === "accepted";
    say(accepted ? "Filed. Thank you." : "The office cannot accept that. It has been noted.");
    fly(canvas, accepted);
    sound.chime(accepted ? [523, 698] : [233, 196]);
    onAnswer(accepted, id);
    showItem();
  }

  function turn(degrees: number) {
    if (degrees !== 0) turned = true;
    dial = (((dial + degrees) % 360) + 360) % 360;
    refresh(true);
  }

  // Dragging turns the ring by the angle the pointer travels around the centre.
  let lastAngle: number | null = null;
  let travelled = 0;
  const angleOf = (event: PointerEvent) => {
    const box = ring.getBoundingClientRect();
    return Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) / RAD;
  };
  ring.addEventListener("pointerdown", (event) => {
    ring.setPointerCapture(event.pointerId);
    lastAngle = angleOf(event);
    travelled = 0;
  });
  ring.addEventListener("pointermove", (event) => {
    if (lastAngle === null) return;
    const angle = angleOf(event);
    const by = ((angle - lastAngle + 540) % 360) - 180;
    travelled += Math.abs(by);
    turn(by);
    lastAngle = angle;
  });
  for (const type of ["pointerup", "pointercancel"] as const) {
    ring.addEventListener(type, (event) => {
      if (lastAngle === null) return;
      lastAngle = null;
      const { marks } = review.current;
      if (type !== "pointerup" || !marks || travelled > 3 || review.clarity(dial) < 1) return;
      const box = canvas.getBoundingClientRect();
      const tapped = markAt(marks, frameOf(box.width), event.clientX - box.left, event.clientY - box.top);
      if (tapped !== -1) answer(tapped);
    });
  }
  ring.addEventListener("keydown", (event) => {
    const way = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
    if (!way) return;
    event.preventDefault();
    turn(way * KEY_DEGREES);
  });

  buttons.forEach((button, i) => button.addEventListener("click", () => answer(i)));
  addEventListener("keydown", (event) => {
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    if (document.querySelector("dialog[open]") || root.offsetParent === null || root.inert) return;
    if (["1", "2", "3"].includes(event.key)) answer(Number(event.key) - 1);
  });
  soundButton.addEventListener("click", () => {
    const on = soundButton.getAttribute("aria-pressed") !== "true";
    sound.turnOn(on);
    soundButton.setAttribute("aria-pressed", String(on));
    soundButton.querySelector("span")!.textContent = on ? "Sound on" : "Sound off";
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

  // Where the picture sits: it covers the opening and keeps its proportions.
  function frameOf(size: number): Frame | null {
    const b = current();
    if (!hasPicture(b.kind)) return null;
    const picture = pictureFor(b);
    const isVideo = picture instanceof HTMLVideoElement;
    if (isVideo ? picture.readyState < 2 : !picture.complete) return null;
    const fullWidth = isVideo ? picture.videoWidth : picture.naturalWidth;
    const fullHeight = isVideo ? picture.videoHeight : picture.naturalHeight;
    if (!fullWidth) return null;
    const scale = (size * OPENING * 2.2) / Math.min(fullWidth, fullHeight);
    const width = fullWidth * scale;
    const height = fullHeight * scale;
    return { picture, fullWidth, fullHeight, width, height, x: (size - width) / 2, y: (size - height) / 2 };
  }

  function drawPicture(pen: CanvasRenderingContext2D, frame: Frame, clarity: number) {
    const { picture, fullWidth, fullHeight, width, height, x, y } = frame;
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

  function draw() {
    if (shownAsset !== review.asset) showItem();
    const size = canvas.clientWidth;
    sound.hear(size > 0);
    if (size === 0) return;
    const pen = fitCanvas(canvas);
    const styles = getComputedStyle(ring);
    const ink = styles.getPropertyValue("--ink");
    const signal = styles.getPropertyValue("--signal");
    const centre = size / 2;
    const radius = size * OPENING;
    const clarity = review.clarity(dial);
    pen.clearRect(0, 0, size, size);

    pen.save();
    pen.beginPath();
    traceLobe(pen, centre, centre, radius, 0.07, -Math.PI / 2);
    pen.fillStyle = styles.getPropertyValue("--void");
    pen.fill();
    pen.clip();
    const { kind, beats } = current();
    const frame = frameOf(size);
    const time = still.matches ? 0 : (performance.now() - shownAt) / 1000;
    const tube = { pen, centre, radius, clarity, time, colour: styles.getPropertyValue("--wave") };
    if (kind === "sent") {
      if (frame) drawSent(tube, frame, still.matches ? 1 : time / 2.5, styles.getPropertyValue("--shell"));
    } else if (frame) drawPicture(pen, frame, clarity);
    else if (kind === "code") drawCode(tube, beats!, sound.at() ?? time);
    else if (kind === "record") drawRecord(tube, (at) => sound.wave(at));
    else if (!hasPicture(kind)) drawVoice(tube, (at) => sound.wave(at));
    if (clarity < 1) {
      if (!still.matches) makeNoise();
      pen.globalAlpha = 0.12 + 0.88 * (1 - clarity) ** 1.3;
      pen.imageSmoothingEnabled = false;
      pen.drawImage(noise, centre - radius * 1.1, centre - radius * 1.1, radius * 2.2, radius * 2.2);
    }
    pen.restore();
    const { marks } = review.current;
    if (marks && frame && clarity === 1) drawMarks(pen, marks, frame, styles.getPropertyValue("--shell"), ink);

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

    // The part to hold, on the same turn as the dial.
    const sway = turned || still.matches ? 0 : Math.sin(performance.now() / 420) * 11;
    const at = (dial + sway) * RAD - Math.PI / 2;
    const out = lobe(at, radius * 1.13, 0.07, -Math.PI / 2);
    pen.beginPath();
    traceLobe(pen, centre + Math.cos(at) * out, centre + Math.sin(at) * out, size * 0.036, 0.12, at);
    pen.fillStyle = clarity === 1 ? styles.getPropertyValue("--leaf") : signal;
    pen.fill();
    pen.strokeStyle = styles.getPropertyValue("--shell");
    pen.lineWidth = 3;
    pen.stroke();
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
