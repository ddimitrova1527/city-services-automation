import { test, expect } from "@playwright/test";

test.describe("New Request Wizard tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
    await page.getByRole("textbox", { name: "Email" }).fill("john@example.com");
    await page.getByRole("textbox", { name: "Password" }).fill("password123");
    await page.getByTestId("cs-login-submit").click();
  });

  test.afterEach(async ({ page }) => {
    await page.close();
  });

  // Fill out Basic information page and click next to go to the next step of the wizard
  test("fill out New Basic Information form", async ({ page }) => {
    // Click on "New Request" button
    await page
      .getByTestId("cs-app-header")
      .getByTestId("cs-nav-new-request")
      .click();

    await expect(
      page.getByRole("heading", { name: "Submit New Service Request" }),
    ).toBeVisible();

    await page
      .getByRole("textbox", { name: "Request Title" })
      .fill("New Request");
    await page
      .getByRole("textbox", { name: "Description" })
      .fill("description should be more than 29 characters and ten words");
    await page.getByTestId("cs-new-request-category").click();
    await page.getByRole("option", { name: "Roads & Infrastructure" }).click();
    await page.getByTestId("cs-new-request-wizard-next").click();

    // Assert Basic Information page is filled out and the user is navigated to Location details page
    const step2Container = page.getByTestId("cs-new-request-step-2");
    await expect(
      step2Container.getByRole("heading", {
        name: "Location Details",
        level: 6,
      }),
    ).toBeVisible();

    // Fill out Location Details page and click next to go to the next step of the wizard
  });

  test("fill out Location Details form", async ({ page }) => {
    // Click on "New Request" button
    await page
      .getByTestId("cs-app-header")
      .getByTestId("cs-nav-new-request")
      .click();

    await expect(
      page.getByRole("heading", { name: "Submit New Service Request" }),
    ).toBeVisible();

    await page
      .getByRole("textbox", { name: "Request Title" })
      .fill("New Request");
    await page
      .getByRole("textbox", { name: "Description" })
      .fill("description should be more than 29 characters and ten words");
    await page.getByTestId("cs-new-request-category").click();
    await page.getByRole("option", { name: "Roads & Infrastructure" }).click();
    await page.getByTestId("cs-new-request-wizard-next").click();

    await page
      .getByRole("textbox", { name: "Street Address" })
      .fill("Test Address Str");
    await page.getByRole("textbox", { name: "City" }).fill("Sofia");
    await page.getByRole("textbox", { name: "Postal Code" }).fill("1000");
    await page
      .getByRole("textbox", { name: "Location Description" })
      .fill("test location description");
    await page.getByTestId("cs-new-request-wizard-next").click();

    // Assert Location Details page is filled out and the user is navigated to Contact Information page
    const step3Container = page.getByTestId("cs-new-request-step-3");
    await expect(
      step3Container.getByRole("heading", {
        name: "Contact Information",
        level: 6,
      }),
    ).toBeVisible();
  });
});
