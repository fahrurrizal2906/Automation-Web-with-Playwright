import { After, Before } from '@cucumber/cucumber'
import { chromium } from '@playwright/test'
import { CustomWorld } from './world'

Before(async function (this: CustomWorld) {
  // Headless mengikuti lingkungan, bukan dipatok.
  //
  // Sebelumnya `headless: false` dipatok, dan itu membuat suite ini mustahil
  // jalan di CI: runner GitHub tidak punya layar, sehingga browser gagal
  // start dengan "Missing X server or $DISPLAY" dan seluruh langkah di-skip.
  // Gejalanya menyesatkan — terlihat seperti test yang gagal, padahal
  // browsernya bahkan tidak sempat terbuka.
  //
  // Di mesin sendiri tetap berjendela seperti semula, jadi masih enak dipakai
  // saat menulis skenario baru. Paksa headless secara lokal dengan
  // `HEADLESS=1 npm test` bila ingin lebih cepat.
  const headless = Boolean(process.env.CI) || process.env.HEADLESS === '1'

  const browser = await chromium.launch({ headless })
  const context = await browser.newContext()

  this.browser = browser
  this.context = context
  this.page = await context.newPage()
})

After(async function (this: CustomWorld) {
  await this.page?.close()
  await this.context?.close()
  await this.browser?.close()
})
