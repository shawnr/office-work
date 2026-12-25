import { broadcasts } from "../src/data/broadcasts";
import { test } from "@playwright/test";
test("video", async ({ page }) => {
  await page.goto("./");
  const files = broadcasts.filter((b) => b.kind === "moving").filter((_, i) => i % 26 === 0).map((b) => b.file);
  const out = await page.evaluate(async (files) => {
    const lines = [["video/mp4", 'video/mp4; codecs="avc1.42E01E"', "video/webm"].map((t) => `${t}=${document.createElement("video").canPlayType(t)}`).join(" | ")];
    for (const file of files) for (const attached of [false, true]) {
      const v = document.createElement("video");
      const events: string[] = [];
      for (const e of ["loadedmetadata", "loadeddata", "canplay", "playing", "stalled", "suspend", "error", "waiting"]) v.addEventListener(e, () => events.push(e));
      v.muted = v.loop = v.playsInline = true; v.preload = "auto";
      v.src = `broadcasts/${file}`;
      if (attached) document.body.append(v);
      const played = await Promise.race([v.play().then(() => "played", (e) => String(e)), new Promise((r) => setTimeout(() => r("pending"), 4000))]);
      await new Promise((r) => setTimeout(r, 600));
      const c = document.createElement("canvas"); c.width = c.height = 64;
      const pen = c.getContext("2d")!; pen.drawImage(v, 0, 0, 64, 64);
      const d = pen.getImageData(0, 0, 64, 64).data; const s = new Set<string>();
      for (let i = 0; i < d.length; i += 4) s.add([d[i], d[i + 1], d[i + 2], d[i + 3]].join());
      lines.push(`${file} attached=${attached} ready=${v.readyState} size=${v.videoWidth}x${v.videoHeight} t=${v.currentTime} err=${v.error?.message} play=${played} shades=${s.size} [${events}]`);
      v.remove();
    }
    return lines;
  }, files);
  console.log(out.join("\n"));
});
