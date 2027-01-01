import { test, expect } from "@playwright/test";
test("a new builder can simulate both outcomes and reload", async ({
  page,
}) => {
  const username = "tester" + Date.now();
  await page.goto("/");
  await page.getByRole("tab", { name: "Create account" }).click();
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Email").fill(`${username}@example.com`);
  await page.getByLabel("Password").fill("development-only");
  await page.getByRole("button", { name: "Create workspace" }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: "Open sample" }).click();
  await expect(page.getByText("Check priority")).toBeVisible();
  const run = page.getByRole("button", { name: "Publish", exact: true });
  await run.click();
  await expect(
    page.getByText("Simulated notification:", { exact: false }),
  ).toBeVisible();
  await page.getByLabel("Test input").fill('{"priority":"low"}');
  await run.click();
  await expect(page.getByText("Updated status")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Runs", exact: true }).click();
  await expect(page.locator("table.runs-table tbody tr")).toHaveCount(2);
});
