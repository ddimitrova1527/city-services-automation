import { test, expect } from "@playwright/test";

test("test", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("textbox", { name: "Email" }).fill("john@example.com");
  await page.getByRole("textbox", { name: "Password" }).fill("password123");

  await expect(
    page.getByRole("heading", { name: /All Service Requests/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("cell", { name: "Roads & Infrastructure" }).nth(2),
  ).toBeVisible();
});
