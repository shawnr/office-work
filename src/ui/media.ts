// How each kind of item looks in the opening, and the marks a question can put
// on a picture. Everything is drawn from its settings, so nothing is kept here.

import type { Mark } from "../core/review";
import { lobe, traceLobe } from "./shape";

export type Frame = {
  picture: HTMLImageElement | HTMLVideoElement;
  fullWidth: number;
  fullHeight: number;
  x: number;
  y: number;
  width: number;
  height: number;
};

export type Tube = {
  pen: CanvasRenderingContext2D;
  centre: number;
  radius: number;
  clarity: number;
  time: number; // seconds since the item was shown
  colour: string;
};

const TOP = -Math.PI / 2;
const MARK_SIZE = 17;

export function drawVoice({ pen, centre, radius, colour }: Tube, wave: (at: number) => number) {
  pen.strokeStyle = colour;
  pen.lineWidth = 2;
  for (const [base, reach] of [[0.32, 0.5], [0.55, 0.65], [0.78, 0.5]]) {
    pen.beginPath();
    for (let i = 0; i <= 180; i++) {
      const angle = (i / 180) * Math.PI * 2;
      // Runs out and back along the wave, so the ring closes without a step.
      const swing = wave(i < 90 ? i / 90 : (180 - i) / 90);
      const r = lobe(angle, radius * (base + swing * reach * 0.5), 0.07, TOP);
      pen.lineTo(centre + Math.cos(angle) * r, centre + Math.sin(angle) * r);
    }
    pen.stroke();
  }
}

// A disc of grooves that turns at the speed it is playing.
export function drawRecord({ pen, centre, radius, colour, time, clarity }: Tube, wave: (at: number) => number) {
  const turn = TOP + time * (0.4 + 1.2 * clarity);
  pen.strokeStyle = colour;
  for (let groove = 0; groove < 12; groove++) {
    const base = 0.3 + groove * 0.055;
    pen.globalAlpha = groove % 3 === 0 ? 1 : 0.45;
    pen.lineWidth = groove % 3 === 0 ? 2 : 1.2;
    pen.beginPath();
    for (let i = 0; i <= 120; i++) {
      const angle = (i / 120) * Math.PI * 2;
      const swing = wave(i < 60 ? i / 60 : (120 - i) / 60) * 0.07;
      const r = lobe(angle, radius * (base + swing), 0.16 - groove * 0.008, turn);
      pen.lineTo(centre + Math.cos(angle) * r, centre + Math.sin(angle) * r);
    }
    pen.stroke();
  }
  pen.globalAlpha = 1;
  pen.beginPath();
  traceLobe(pen, centre, centre, radius * 0.17, 0.2, turn);
  pen.fillStyle = colour;
  pen.fill();
}

// Tones wound along three turns of tape, with the one being heard made bold.
// Until it is tuned the turns do not line up.
export function drawCode({ pen, centre, radius, colour, clarity }: Tube, beats: number[], seconds: number) {
  const total = beats.reduce((sum, beat) => sum + beat, 0);
  const now = (seconds * 100) % total;
  const turns = 3;
  pen.strokeStyle = colour;
  pen.lineCap = "round";
  let start = 0;
  beats.forEach((beat, i) => {
    const end = start + beat;
    if (i % 2 === 0) {
      const heard = now >= start && now < end;
      pen.lineWidth = radius * (heard ? 0.13 : 0.07);
      pen.globalAlpha = now >= start ? 1 : 0.45;
      pen.beginPath();
      const steps = Math.max(2, Math.ceil(((end - start) / total) * 200));
      for (let s = 0; s <= steps; s++) {
        const along = ((start + ((end - start) * s) / steps) / total) * turns;
        const slip = (1 - clarity) * Math.sin(Math.floor(along) * 2.4 + 1) * 4;
        const angle = TOP + along * Math.PI * 2 + slip;
        const r = lobe(angle, radius * (0.82 - along * 0.19), 0.07, TOP);
        pen.lineTo(centre + Math.cos(angle) * r, centre + Math.sin(angle) * r);
      }
      pen.stroke();
    }
    start = end;
  });
  pen.globalAlpha = 1;
}

// A page that arrives a line at a time. `shown` is how much is here, 0 to 1.
// Off tune, every line starts a little further along than the last.
export function drawSent({ pen, centre, radius, clarity }: Tube, frame: Frame, shown: number, paper: string) {
  const { picture, fullWidth, fullHeight, x, y, width, height } = frame;
  const lines = 72;
  const reach = radius * 1.1;
  const step = height / lines;
  pen.fillStyle = paper;
  pen.fillRect(centre - reach, centre - reach, reach * 2, reach * 2);
  pen.globalCompositeOperation = "multiply";
  const here = Math.min(lines, Math.ceil(shown * lines));
  // Lines meet on whole pixels, or a seam shows between them.
  const scale = pen.getTransform().d;
  const edge = (i: number) => Math.round((y + i * step) * scale) / scale;
  for (let i = 0; i < here; i++) {
    const lean = (i - lines / 2) * (1 - clarity) * (width / 30);
    const shift = ((lean % width) + width) % width;
    for (const left of shift === 0 ? [0] : [shift, shift - width]) {
      pen.drawImage(picture, 0, (i / lines) * fullHeight, fullWidth, fullHeight / lines, x + left, edge(i), width, edge(i + 1) - edge(i));
    }
  }
  pen.globalCompositeOperation = "source-over";
  if (here < lines) {
    pen.fillStyle = "#8a14c9";
    pen.fillRect(centre - reach, y + here * step, reach * 2, 3);
  }
}

const spot = (mark: Mark, frame: Frame) => ({ x: frame.x + mark[0] * frame.width, y: frame.y + mark[1] * frame.height });

export function drawMarks(pen: CanvasRenderingContext2D, marks: Mark[], frame: Frame, fill: string, ink: string) {
  pen.save();
  pen.textAlign = "center";
  pen.textBaseline = "middle";
  pen.font = '700 17px "Kodchasan", sans-serif';
  marks.forEach((mark, i) => {
    const { x, y } = spot(mark, frame);
    pen.beginPath();
    traceLobe(pen, x, y, MARK_SIZE, 0.14, TOP);
    pen.fillStyle = fill;
    pen.fill();
    pen.strokeStyle = ink;
    pen.lineWidth = 2.5;
    pen.stroke();
    pen.fillStyle = ink;
    pen.fillText(String(i + 1), x, y + 1);
  });
  pen.restore();
}

// Which mark is under a tap, or -1.
export function markAt(marks: Mark[], frame: Frame | null, x: number, y: number): number {
  if (!frame) return -1;
  return marks.findIndex((mark) => {
    const at = spot(mark, frame);
    return Math.hypot(at.x - x, at.y - y) < MARK_SIZE + 9;
  });
}
