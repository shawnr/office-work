// Listens to what the page sends to the speakers. Only a person can say how it
// sounds, so this checks that there is something there.

import type { Page } from "@playwright/test";
import { closeDialogs, expect, ring, startAt, test } from "./player";

type Ears = Window & { contexts: AudioContext[]; ear?: AnalyserNode; session: { type: string } };

// Stands between the page and the speakers.
async function listen(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as Ears;
    w.contexts = [];
    w.session = { type: "auto" };
    Object.defineProperty(navigator, "audioSession", { value: w.session, configurable: true });
    const connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (this: AudioNode, to: any, ...rest: any[]) {
      if (to instanceof AudioDestinationNode) {
        w.contexts.push(this.context as AudioContext);
        w.ear = this.context.createAnalyser();
        (connect as any).call(this, w.ear);
      }
      return (connect as any).call(this, to, ...rest);
    } as typeof connect;
  });
}

const loudest = (page: Page) => page.evaluate(() => {
  const { ear } = window as unknown as Ears;
  const heard = new Float32Array(ear?.fftSize ?? 0);
  ear?.getFloatTimeDomainData(heard);
  return Math.max(0, ...heard.map(Math.abs));
});
const states = (page: Page) => page.evaluate(() => (window as unknown as Ears).contexts.map((c) => c.state));
const session = (page: Page) => page.evaluate(() => (window as unknown as Ears).session.type);

test("turning the ring makes a sound, and the sound button stops it", async ({ page }) => {
  await listen(page);
  await startAt(page, 1);
  await closeDialogs(page);
  await ring(page).focus();
  const box = (await ring(page).boundingBox())!;
  const x = box.x + box.width / 2;
  await page.mouse.move(x, box.y + 20);
  await page.mouse.down();
  await page.mouse.up();
  await expect.poll(() => states(page)).toEqual(["running"]);
  // An iPhone with its silent switch on needs this.
  expect(await session(page)).toBe("playback");
  await expect.poll(async () => {
    await page.keyboard.press("ArrowRight");
    return loudest(page);
  }).toBeGreaterThan(0.005);

  await page.getByRole("button", { name: "Sound on" }).click();
  await expect.poll(() => states(page)).toEqual(["suspended"]);
  expect(await session(page)).toBe("auto");
  await page.getByRole("button", { name: "Sound off" }).click();
  await expect.poll(() => states(page)).toEqual(["running"]);
});
