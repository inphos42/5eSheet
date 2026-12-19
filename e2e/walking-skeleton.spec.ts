import { expect, test } from "@playwright/test";

test("creates and edits a local character", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "5eSheet" })).toBeVisible();
  await page.getByRole("button", { name: "New character" }).click();
  await expect(page.getByLabel("Character name")).toBeVisible();

  await page.getByLabel("Character name").fill("Browser hero");
  await page.getByLabel("Maximum HP").fill("18");
  await page.reload();

  await expect(page.getByLabel("Character name")).toHaveValue("Browser hero");
  await expect(page.getByLabel("Maximum HP")).toHaveValue("18");
});
