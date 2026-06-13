import { Locator, Page, expect } from "@playwright/test";

class NewAccount {
  page: Page;
  newAccountLink: Locator;
  accountTypeDropdown: Locator;
  existingAccountDropdown: Locator;
  createAccountBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.newAccountLink = this.page.getByRole("link", {
      name: "Open New Account",
    });
    this.accountTypeDropdown = this.page.locator("select#type");
    this.existingAccountDropdown = this.page.locator("select#fromAccountId");
    this.createAccountBtn = this.page.locator(
      '//input[@type="button"][@value="Open New Account"]',
    );
  }
  public newAccountNumber: string | null = null;
  async NaviagteToAccountPage() {
    await this.newAccountLink.click();
    await this.page.waitForLoadState("domcontentloaded");
  }
  async createSavingsAccount() {
    //!sometimes options are not loading so increating timeout
    await this.page.waitForSelector("select#fromAccountId option", {
      state: "attached",
      timeout: 10000,
    });
    await this.accountTypeDropdown.selectOption("SAVINGS");
    await this.createAccountBtn.click();

    //! Waitint for the result
    await expect(this.page.locator("#openAccountResult")).toBeVisible({
      timeout: 15000,
    });

    let newAccountNumber = await this.page
      .locator("a#newAccountId")
      .textContent();
    console.log("New Savings Account:", newAccountNumber);
    return newAccountNumber;
  }
  async createCheckingAccount() {
    await this.page.waitForSelector("select#fromAccountId option", {
      state: "attached",
      timeout: 10000,
    });
    await this.accountTypeDropdown.selectOption("CHECKING");
    await this.createAccountBtn.click();

    await expect(this.page.locator("#openAccountResult")).toBeVisible({
      timeout: 15000,
    });

    let newAccountNumber = await this.page
      .locator("a#newAccountId")
      .textContent();
    console.log("New Checking Account:", newAccountNumber);
    return newAccountNumber;
  }
}
export default NewAccount;
