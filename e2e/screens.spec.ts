// Looks at every view at every rank. Pictures land in screens/, and GitHub
// keeps them with each run.

import { RANKS } from "../src/core/career";
import { SPOILERS } from "../src/data/spoilers";
import { closeDialogs, expect, expectFits, startAt, test } from "./player";

const CTO = RANKS.findIndex((rank) => rank.title === "CTO"); // the reveal

for (const [rank, { title }] of RANKS.entries()) {
  test(`${title} screens fit and keep the secret`, async ({ page }, info) => {
    await startAt(page, rank);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
    await closeDialogs(page);

    const tabs = page.getByRole("navigation").getByRole("button");
    const views = (await tabs.evaluateAll((all) =>
      all.filter((tab) => tab.checkVisibility()).map((tab) => (tab as HTMLElement).dataset.view!)));
    for (const view of views.length ? views : ["review"]) {
      if (views.length) await page.locator(`nav [data-view="${view}"]`).click();
      await page.screenshot({
        path: `screens/${info.project.name}/${rank + 1}-${title.replace(/\W+/g, "-")}-${view}.jpg`,
        quality: 85,
        fullPage: true,
      });

      await expectFits(page, view);

      if (rank < CTO) {
        const words = await page.evaluate(() => [
          document.title,
          ...[...document.querySelectorAll("meta")].map((m) => m.content),
          document.body.innerText,
          ...[...document.querySelectorAll("[aria-label], [title], [alt]")].flatMap((e) =>
            ["aria-label", "title", "alt"].map((a) => e.getAttribute(a) ?? "")),
        ]);
        expect(words.filter((text) => SPOILERS.test(text)), view).toEqual([]);
      }
    }
  });
}
