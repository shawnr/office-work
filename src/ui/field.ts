// The growth rings behind everything. They fill outward from the item as the
// player nears a promotion.

import { fitCanvas, traceLobe } from "./shape";

const RINGS = 36;

export function drawField(
  canvas: HTMLCanvasElement,
  centre: { x: number; y: number; radius: number },
  progress: number,
) {
  const pen = fitCanvas(canvas);
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const styles = getComputedStyle(canvas);
  pen.clearRect(0, 0, width, height);

  const reach = Math.hypot(width, height);
  const filled = progress * RINGS;
  let radius = centre.radius * 1.34;
  for (let i = 0; i < RINGS; i++) {
    const done = i < filled;
    pen.beginPath();
    traceLobe(pen, centre.x, centre.y, radius, 0.05 + i * 0.0035, -Math.PI / 2 + i * 0.045);
    pen.strokeStyle = styles.getPropertyValue(done ? "--ring-done" : "--ring");
    pen.lineWidth = done ? 2.5 : 1.25;
    pen.stroke();
    radius += 7 + i * 1.1;
    if (radius > reach) break;
  }
}
