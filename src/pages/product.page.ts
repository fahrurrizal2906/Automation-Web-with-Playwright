import { Page } from '@playwright/test';
import { When } from "@cucumber/cucumber";
//import { softClick } from "../../src/helpers/softActions";

export class ProductPage {
  readonly page: Page;
  private titleHeader = '.title';

  constructor(page: Page) {
    this.page = page;
  }

  async getPageTitle(): Promise<string> {
    return (await this.page.textContent(this.titleHeader)) ?? '';
  }

  async clickProduct(productName: string) {
 // ✅ exact match ke judul produk di Saucedemo
const selector = `xpath=//div[@class="inventory_item_name" and text()="${productName}"]`;



  //await softClick(this.page, productName, `Click product "${productName}"`);
}

}
