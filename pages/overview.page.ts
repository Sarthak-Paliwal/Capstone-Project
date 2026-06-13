import {Locator,Page} from "@playwright/test"
class Overview{
    page:Page
    accountOverviewLink:Locator
    accountNumberText:Locator
    availableAmountText:Locator
    
    constructor(page:Page){
        this.page=page;
        this.accountOverviewLink=this.page.getByRole("link",{name:"Accounts Overview"})
        this.accountNumberText=this.page.locator("//a[contains(@href,'activity')]").first();
        this.availableAmountText=this.page.locator('(//td[@align="right"]/following-sibling::*)[1]/b').first()
    }
    

async navigateToOverviewPage(){
    await this.accountOverviewLink.click();
    
}
//! storing the details in a obj and loggin them 
async getAccountDetails() {
    let initialAccountDetails={
        accNumber : await this.accountNumberText.textContent(),
        accountBalance:await this.availableAmountText.textContent()
    }
    console.log("Account Details:", initialAccountDetails);
    return initialAccountDetails;
}

}
export default Overview;