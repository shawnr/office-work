// Every kind of item and every way to answer. The ring and the plain buttons
// are tested in play.spec.ts.

import type { Kind } from "../src/data/broadcast";
import { broadcasts } from "../src/data/broadcasts";
import { CLAIMS, FOLLOW_UPS } from "../src/data/findings";
import { credits, expect, expectFits, middle, ring, startWith, test, tuneWithKeys } from "./player";
import type { Page } from "@playwright/test";

const kinds: Kind[] = ["still", "moving", "sent", "sound", "record", "code"];
const answers = (page: Page) => page.locator("#review [data-option]");
const first = (has: "marks" | "pictures") => {
  const item = broadcasts.find((b) => b.questions.some((q) => q[has]))!;
  return [item.id, item.questions.findIndex((q) => q[has])] as const;
};

// The board earns too, so the credits alone would not prove it.
async function expectFiled(page: Page, before: number) {
  await expect(page.locator("#message")).toHaveText(/Filed\. Thank you\.|what we know/);
  await expect.poll(() => credits(page)).toBeGreaterThan(before);
}

// How many different shades are in the middle of the opening.
const shades = (page: Page) =>
  ring(page).locator("canvas").evaluate((canvas: HTMLCanvasElement) => {
    const size = Math.floor(canvas.width / 2);
    const { data } = canvas.getContext("2d")!.getImageData(size / 2, size / 2, size, size);
    const seen = new Set<string>();
    for (let i = 0; i < data.length; i += 4) seen.add(`${data[i]},${data[i + 1]},${data[i + 2]}`);
    return seen.size;
  });

for (const kind of kinds) {
  test(`shows an item that is ${kind}, and files it`, async ({ page, browserName }) => {
    const item = broadcasts.find((b) => b.kind === kind)!;
    const { accepts: [answer] } = await startWith(page, item.id);
    await tuneWithKeys(page);
    // The Safari that GitHub runs says films are playing but leaves every frame
    // empty, even in a plain video element. A real iPhone has to be the judge.
    if (kind !== "moving" || browserName !== "webkit") {
      await expect.poll(() => shades(page), "something is drawn once it is clear").toBeGreaterThan(1);
    }
    if (item.transcript) await expect(page.getByText(item.transcript)).toBeVisible();
    const before = await credits(page);
    await page.keyboard.press(String(answer + 1));
    await expectFiled(page, before);
  });
}

test("takes an answer from a tap on the picture, once it is clear", async ({ page }) => {
  const { marks, accepts: [answer] } = await startWith(page, ...first("marks"));
  const centre = await middle(ring(page));
  const { width } = (await ring(page).boundingBox())!;
  // Pictures are square, and a little larger than the opening they show through.
  const [x, y] = marks![answer].map((at) => (at - 0.5) * width * 0.375 * 2.2);
  const tap = () => (test.info().project.use.hasTouch
    ? page.touchscreen.tap(centre.x + x, centre.y + y)
    : page.mouse.click(centre.x + x, centre.y + y));

  const ask = await page.locator("#review [data-ask]").innerText();
  await tap();
  await expect(page.locator("#review [data-ask]")).toHaveText(ask);

  await tuneWithKeys(page);
  const before = await credits(page);
  await expect(async () => {
    await tap(); // does nothing until the picture has loaded
    await expect(page.locator("#message")).toHaveText("Filed. Thank you.", { timeout: 500 });
  }).toPass();
  await expectFiled(page, before);
});

test("shows pictures as answers", async ({ page }) => {
  const { accepts: [answer] } = await startWith(page, ...first("pictures"));
  const pictures = answers(page).locator("img");
  await expect(pictures).toHaveCount(3);
  await expect.poll(() => pictures.evaluateAll((all) => all.every((i) => (i as HTMLImageElement).naturalWidth > 0))).toBe(true);
  await tuneWithKeys(page);
  const before = await credits(page);
  await answers(page).nth(answer).click();
  await expectFiled(page, before);
});

test("writes numbers in both kinds of writing", async ({ page }) => {
  const isCount = (options: string[]) => options.every((option) => /^\d+$/.test(option));
  const item = broadcasts.find((b) => isCount(b.questions[0].options))!;
  const { options, accepts: [answer] } = await startWith(page, item.id);
  await expect(answers(page).locator("span")).toHaveText(options);
  await expect(answers(page).locator("[data-art] svg").first()).toBeVisible();
  await tuneWithKeys(page);
  const before = await credits(page);
  await answers(page).nth(answer).click();
  await expectFiled(page, before);
});

test("believes what it is told, asks about it later, and keeps a list", async ({ page }) => {
  const known = page.getByRole("button", { name: /What we know/ });
  await startWith(page, "stroll");
  await expect(known).toBeHidden();
  await tuneWithKeys(page);
  await answers(page).filter({ hasText: "They are sad" }).click();
  await expect(page.locator("#message")).toContainText(CLAIMS["walk.sad"]);
  await known.click();
  const list = page.getByRole("dialog", { name: "What we know" });
  await expect(list).toContainText(CLAIMS["walk.sad"]);
  await expectFits(page, "what we know");
  await page.screenshot({ path: `screens/${test.info().project.name}/known.jpg`, quality: 85 });
  await list.getByRole("button", { name: "Continue" }).click();

  // The office asks about it within a few items, and won't be told otherwise.
  const { ask, options } = FOLLOW_UPS.find((f) => f.item === "covering" && f.when === "walk.sad")!.question;
  await page.evaluate(() => (Math.random = () => 0));
  await expect(async () => {
    if ((await page.locator("#review [data-ask]").textContent()) === ask) return;
    await tuneWithKeys(page);
    await answers(page).first().click();
    expect(await page.locator("#review [data-ask]").textContent()).toBe(ask);
  }).toPass();
  await tuneWithKeys(page);
  await answers(page).filter({ hasText: options[2] }).click();
  await expect(page.locator("#message")).toContainText("does not agree with what we know");
});
