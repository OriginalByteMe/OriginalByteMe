import { expect, test } from "@playwright/test";

test("tour keeps the chosen character across scenes and hands off to Ask-Me", async ({ page }) => {
  await page.goto("/");
  const tour = page.getByRole("region", { name: "Island tour" });
  const button = (name: string) => tour.getByRole("button", { name, exact: true });
  await expect(button("Sketch")).toHaveAttribute("aria-pressed", "true", { timeout: 15000 });
  await expect(tour.locator("canvas")).toBeVisible();
  await expect(page.getByTestId("backdrop")).toHaveAttribute("data-shader-active", "false");
  await button("Clay").click();
  await button("Pause animation").click();
  await button("Work").click();
  await expect(tour.getByRole("link", { name: "Moodify" })).toBeInViewport();
  await button("About").click();
  await expect(tour).toContainText("3D printing");
  await button("Contact").click();
  await expect(button("Clay")).toHaveAttribute("aria-pressed", "true");
  await expect(button("Play animation")).toBeVisible();
  await tour.getByRole("link", { name: "Ask me anything" }).click();
  await expect(page.getByRole("textbox", { name: "Ask a question about Noah" })).toBeInViewport();
});

test("mobile reduced motion keeps the tour usable without WebGL", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => { window.WebGL2RenderingContext = undefined!; });
  await page.goto("/");
  const tour = page.getByRole("region", { name: "Island tour" });
  await expect(tour.getByRole("img", { name: "Noah waving" })).toBeInViewport();
  await tour.getByRole("button", { name: "Explore my work" }).click();
  await expect(tour.getByRole("link", { name: "Moodify" })).toBeInViewport();
});
