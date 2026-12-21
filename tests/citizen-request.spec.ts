import { expect, test, type Page } from "@playwright/test";

test.setTimeout(15_000);

const CITIZEN_EMAIL = "john@example.com";
const DEMO_PASSWORD = "password123";

async function loginAsCitizen(page: Page): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("Email").fill(CITIZEN_EMAIL);
  await page.getByLabel("Password").fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: "Login", exact: true }).click();

  await expect(page).toHaveURL("/dashboard");
  await expect(page.getByRole("banner")).toBeVisible();
}

function uniqueTitle(prefix: string): string {
  return `${prefix} ${Date.now().toString(36)}-${test.info().workerIndex}`;
}

async function fillBasicInformation(page: Page, title: string): Promise<void> {
  await page.getByRole("textbox", { name: "Title" }).fill(title);
  await page
    .getByRole("textbox", { name: "Description" })
    .fill("The lamp in front of no. 12 has been off for a week.");
  await page.getByRole("combobox").click();
  await page.getByRole("option", { name: "Roads & Infrastructure" }).click();
  await page.getByRole("button", { name: "Next" }).click();
}

async function fillLocationInformation(page: Page): Promise<void> {
  await page
    .getByRole("textbox", { name: "Street Address" })
    .fill("12 Main St");
  await page.getByRole("textbox", { name: "City" }).fill("Sofia");
  await page.getByRole("textbox", { name: "Postal Code" }).fill("1000");
  await page
    .getByRole("textbox", { name: "Location Description" })
    .fill("In front of the bakery");
  await page.getByRole("button", { name: "Next" }).click();
}

async function fillContactInformation(page: Page): Promise<void> {
  await page.getByRole("textbox", { name: "Email" }).fill(CITIZEN_EMAIL);
  await page.getByRole("textbox", { name: "Phone" }).fill("+359888123456");
  await page.getByRole("button", { name: "Next" }).click();
}

async function submitRequest(page: Page, title: string): Promise<void> {
  await page.getByRole("link", { name: "New Request" }).click();
  await fillBasicInformation(page, title);
  await fillLocationInformation(page);
  await fillContactInformation(page);
  await page
    .getByRole("checkbox", { name: "I agree to the terms and conditions" })
    .check();
  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Submit Request" }).click();

  await expect(page.getByTestId("cs-submit-success")).toContainText(
    "Your service request has been submitted successfully!",
  );
  await expect(page).toHaveURL("/citizen/requests");
}

async function reachAdditionalDetails(page: Page): Promise<void> {
  await page.getByRole("link", { name: "New Request" }).click();
  await fillBasicInformation(page, uniqueTitle("Invalid file"));
  await fillLocationInformation(page);
  await fillContactInformation(page);

  await expect(
    page.getByRole("heading", { name: "Step 4 of 5: Additional Details" }),
  ).toBeVisible();
}

test("creates a request from login and sees it in My Requests", async ({
  page,
}) => {
  const title = uniqueTitle("Broken street light");

  await test.step("log in as a citizen", async () => {
    await loginAsCitizen(page);
  });

  await test.step("submit a complete request", async () => {
    await submitRequest(page, title);
  });

  await test.step("find the request in My Requests", async () => {
    await page.getByPlaceholder("Search requests").fill(title);
    const requestRow = page.getByRole("row").filter({ hasText: title });

    await expect(requestRow).toHaveCount(1);
    await expect(requestRow).toContainText("Submitted");
  });
});

test("rejects a required field left empty", async ({ page }) => {
  await test.step("open the request wizard", async () => {
    await loginAsCitizen(page);
    await page.getByRole("link", { name: "New Request" }).click();
  });

  await test.step("submit the empty step", async () => {
    await page.getByRole("button", { name: "Next" }).click();
  });

  await test.step("remain on step 1 with a required-field error", async () => {
    await expect(page.getByText("Category is required")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Step 1 of 5: Basic Information" }),
    ).toBeVisible();
  });
});

test("rejects a title shorter than five characters", async ({ page }) => {
  await test.step("open step 1 and enter a short title", async () => {
    await loginAsCitizen(page);
    await page.getByRole("link", { name: "New Request" }).click();
    await page.getByRole("textbox", { name: "Title" }).fill("abcd");
  });

  await test.step("submit the invalid title", async () => {
    await page.getByRole("button", { name: "Next" }).click();
  });

  await test.step("remain on step 1 with the title error", async () => {
    await expect(page.getByTestId("cs-new-request-error-title")).toHaveText(
      "Title must be at least 5 characters",
    );
    await expect(
      page.getByRole("heading", { name: "Step 1 of 5: Basic Information" }),
    ).toBeVisible();
  });
});

test("rejects an invalid attachment file type", async ({ page }) => {
  await test.step("reach the attachments step", async () => {
    await loginAsCitizen(page);
    await reachAdditionalDetails(page);
  });

  await test.step("upload an unsupported file", async () => {
    await page.locator("input[type=file]").setInputFiles({
      name: "malware.exe",
      mimeType: "application/x-msdownload",
      buffer: Buffer.from("not an image"),
    });
  });

  await test.step("show the file-type error and remain on step 4", async () => {
    await expect(
      page.getByText("Please upload an image file (JPG, PNG, GIF)"),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Step 4 of 5: Additional Details" }),
    ).toBeVisible();
  });
});
