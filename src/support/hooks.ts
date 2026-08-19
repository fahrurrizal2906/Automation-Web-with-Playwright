import { Before,After } from "@cucumber/cucumber";
import { CustomWorld } from "./world";
//import { Before, After } from "@cucumber/cucumber";   // ✅ Before/After
import { chromium } from "@playwright/test";          // ✅ chromium

Before(async function (this: CustomWorld) {
    const browser = await chromium.launch({ headless: false });
    const context = await browser.newContext();
    this.page = await context.newPage();
    this.browser = browser;
    this.context = context;
});

After(async function (this: CustomWorld) {
    await this.page?.close();
    await this.context?.close();
    await this.browser?.close();
});

