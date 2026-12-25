import { hasPicture } from "../src/data/broadcast";
import { broadcasts } from "../src/data/broadcasts";
import { ARRIVAL } from "../src/data/ending";
import { expect, test } from "./player";

// A file can exist and still not play, so open every one in the browser.
test("every broadcast opens", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop", "once is enough");
  test.setTimeout(120_000);
  await page.goto("./");
  const items = [...broadcasts, ...ARRIVAL.map((beat) => beat.item).filter((item) => !broadcasts.includes(item))];
  const files = items.flatMap((b) => [
    { opensAs: b.kind === "moving" ? "video" : hasPicture(b.kind) ? "img" : "audio", url: `broadcasts/${b.file}` },
    ...(hasPicture(b.kind) && broadcasts.includes(b) ? [{ opensAs: "img", url: `broadcasts/thumbs/${b.id}.jpg` }] : []),
  ]);
  const broken = await page.evaluate(async (all) => {
    const opens = ({ opensAs, url }: (typeof all)[number]) =>
      new Promise<boolean>((done) => {
        setTimeout(() => done(false), 10_000);
        if (opensAs === "img") {
          const image = new Image();
          image.onload = () => done(image.naturalWidth > 0);
          image.onerror = () => done(false);
          image.src = url;
          return;
        }
        const player = document.createElement(opensAs as "video" | "audio");
        player.oncanplay = () => done(player.duration > 0 && (!(player instanceof HTMLVideoElement) || player.videoWidth > 0));
        player.onerror = () => done(false);
        player.preload = "auto";
        player.src = url;
        player.load();
      });
    const failed: string[] = [];
    for (let i = 0; i < all.length; i += 6) {
      const group = all.slice(i, i + 6);
      const results = await Promise.all(group.map(opens));
      failed.push(...group.filter((_, j) => !results[j]).map((f) => f.url));
    }
    return failed;
  }, files);
  expect(broken).toEqual([]);
});
