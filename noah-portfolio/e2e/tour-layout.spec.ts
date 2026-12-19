import { expect, test } from "@playwright/test";

test("the office, room controls and Ask stay in reach on touch and keyboard", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  for (const [width, height] of [[390,844], [1159,652], [809,1024], [1440,900], [1920,1080], [667,375]]) {
    await page.setViewportSize({ width, height });
    await expect(page.getByRole("heading", { name: "Hi, I’m Noah!" })).toBeInViewport();
    await expect(page.locator("canvas")).toBeInViewport({ ratio: .98 });
    const ask = page.getByRole("button", { name: "Ask me anything" });
    await expect(ask).toBeInViewport({ ratio: 1 });
    expect((await ask.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await page.getByRole("button", { name: "Work", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Play animation" })).toBeVisible();
  await page.getByRole("button", { name: "Supa", exact: true }).focus();
  await expect(page.getByRole("status")).toContainText("label");
  await page.getByRole("button", { name: "About" }).click();
  const bubble = await page.getByRole("status").boundingBox();
  const marker = await page.getByRole("button", { name: "Print bed" }).boundingBox();
  expect(bubble!.y + bubble!.height).toBeLessThan(marker!.y);
  await page.getByRole("button", { name: "Ask me anything" }).click();
  await expect(page.getByRole("dialog")).toBeInViewport();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Ask me anything" })).toBeFocused();
});
