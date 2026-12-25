// A link is three strands woven together. They move the way the items do.

const REACH = 5;
const TWIST = 26; // pixels along the link for one turn

export function drawBraid(
  pen: CanvasRenderingContext2D,
  at: (t: number) => { x: number; y: number },
  colours: string[],
  time: number,
) {
  const steps = 48;
  const points = Array.from({ length: steps + 1 }, (_, i) => at(i / steps));
  const lengths = [0];
  for (let i = 1; i <= steps; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y));
  }
  const total = lengths[steps];
  colours.forEach((colour, strand) => {
    pen.beginPath();
    points.forEach((p, i) => {
      const before = points[Math.max(0, i - 1)];
      const after = points[Math.min(steps, i + 1)];
      const reach = Math.hypot(after.x - before.x, after.y - before.y) || 1;
      // The strands meet at both ends.
      const open = Math.min(1, lengths[i] / 24, (total - lengths[i]) / 24);
      const sway = Math.sin(lengths[i] / TWIST - time + (strand * Math.PI * 2) / 3) * REACH * open;
      const x = p.x - ((after.y - before.y) / reach) * sway;
      const y = p.y + ((after.x - before.x) / reach) * sway;
      if (i === 0) pen.moveTo(x, y);
      else pen.lineTo(x, y);
    });
    pen.strokeStyle = colour;
    pen.lineWidth = 2;
    pen.stroke();
  });
}
