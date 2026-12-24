import { test, expect } from "@playwright/test";
test("a new builder can simulate both outcomes and reload", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByLabel("Username").fill("tester" + Date.now());
  await page.getByLabel("Password").fill("development-only");
  await page.getByRole("button", { name: "Create workspace" }).click();
  await page.getByRole("button", { name: "Open sample" }).click();
  await expect(page.getByText("Check priority")).toBeVisible();
  const run = page.getByRole("button", { name: "Publish & run" });
  await run.click();
  await expect(
    page.getByText("Simulated notification:", { exact: false }),
  ).toBeVisible();
  await page.getByLabel("Test input").fill('{"priority":"low"}');
  await run.click();
  await expect(page.getByText("Updated status")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Executions", exact: true }).click();
  await expect(page.locator("button.run-row")).toHaveCount(2);
});
