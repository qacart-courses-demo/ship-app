import type { Locator, Page } from '@playwright/test'

export class HomePage {
  readonly heading: Locator = this.page.getByTestId('shipment-composer-heading')

  constructor(readonly page: Page) {}
}
