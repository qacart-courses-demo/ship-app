import type { Locator, Page } from '@playwright/test'

export class ShipmentsPage {
  readonly successBanner: Locator = this.page.getByTestId('shipments-success-banner')

  constructor(readonly page: Page) {}
}
