// The three-lobed outline that every part of the interface is built from.
// `depth` is how strong the lobes are, and `turn` rotates them (radians).

export function lobe(angle: number, radius: number, depth = 0.07, turn = 0): number {
  return radius * (1 + depth * Math.cos(3 * (angle - turn)));
}

export function traceLobe(
  pen: CanvasRenderingContext2D | Path2D,
  x: number, y: number, radius: number, depth = 0.07, turn = 0,
) {
  const steps = 72;
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    const r = lobe(angle, radius, depth, turn);
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) pen.moveTo(px, py);
    else pen.lineTo(px, py);
  }
  pen.closePath();
}

// The same outline as an SVG path centred on 0,0.
export function lobePath(radius: number, depth = 0.1, turn = -Math.PI / 2): string {
  const points = Array.from({ length: 48 }, (_, i) => {
    const angle = (i / 48) * Math.PI * 2 - Math.PI / 2;
    const r = lobe(angle, radius, depth, turn);
    return `${(Math.cos(angle) * r).toFixed(2)} ${(Math.sin(angle) * r).toFixed(2)}`;
  });
  return `M${points.join("L")}Z`;
}

export function fitCanvas(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ratio = Math.min(devicePixelRatio, 2);
  const width = Math.round(canvas.clientWidth * ratio);
  const height = Math.round(canvas.clientHeight * ratio);
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const pen = canvas.getContext("2d")!;
  pen.setTransform(ratio, 0, 0, ratio, 0, 0);
  return pen;
}
