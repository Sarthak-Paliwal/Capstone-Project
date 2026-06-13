import { Page, Locator, expect } from "@playwright/test"
class TransferFunds {
    page: Page
    fundTransferLink: Locator
    amountIf: Locator
    fromAccountDropdown: Locator
    toAccountDropdown: Locator
    transferBtn: Locator
    constructor(page: Page) {
        this.page = page;
        this.fundTransferLink = this.page.locator('//div[@id="leftPanel"]//a[text()="Transfer Funds"]')
        this.amountIf = this.page.locator('input#amount');
        this.fromAccountDropdown = this.page.locator('select#fromAccountId');
        this.toAccountDropdown = this.page.locator('select#toAccountId');
        this.transferBtn = this.page.locator('//input[@value="Transfer"]')
    }
    async navigateToTransferPage() {
        await this.fundTransferLink.click();
        await this.page.waitForLoadState('domcontentloaded');
    }
    async transfer(transferData: any) {
        await expect(this.page.locator('//h1[contains(text(),"Transfer Funds")]')).toBeVisible()
        
        //! the account number sometimes load sometimes doesnot
        await this.page.waitForSelector('select#fromAccountId option', { state: 'attached', timeout: 10000 });
        await this.page.waitForSelector('select#toAccountId option', { state: 'attached', timeout: 10000 });

        await this.amountIf.fill(`${transferData?.amount}`)
        await this.fromAccountDropdown.selectOption({ index: 0 });

        //! chekcing if two accounts are available--> i created account before every transfer call
        //! It is still showing flaky behaviour
        let optionCount = await this.toAccountDropdown.locator('option').count();
        if (optionCount > 1) {
            await this.toAccountDropdown.selectOption({ index: 1 });
        } else {
            await this.toAccountDropdown.selectOption({ index: 0 });
        }

        await this.transferBtn.click();
    }
}
export default TransferFunds;