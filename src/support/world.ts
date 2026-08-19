import { World } from "@cucumber/cucumber";
import type { Page, BrowserContext, Browser } from "@playwright/test";

export class CustomWorld extends World {
    page!: Page;
    context!: BrowserContext;
    browser!: Browser;
    softErrors: string[] = [];   // ✅ tambahkan ini
}
