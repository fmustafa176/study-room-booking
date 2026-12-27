import { expect, test } from "@playwright/test";

test("student1 logs in, creates a booking and sees it in the list", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
  await page.getByLabel("Username").fill("student1");
  await page.getByLabel("Password").fill("pass1234");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);

  await page.getByLabel("Study room").selectOption({ label: "Library Room 101" });
  await page.getByLabel("Start").fill("2030-05-06T10:00");
  await page.getByLabel("End").fill("2030-05-06T11:00");
  await page.getByRole("button", { name: "Book room" }).click();

  const booking = page.getByRole("list", { name: "My bookings" }).getByRole("listitem");
  await expect(booking).toHaveCount(1);
  await expect(booking).toContainText("Library Room 101");
  await expect(booking).toContainText("pending"); // saved by the API, not just optimistic
});
