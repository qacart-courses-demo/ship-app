import type { Locator, Page } from '@playwright/test'

export class ShipmentDetailPage {
  readonly finalizeButton: Locator = this.page.getByTestId('shipment-detail-finalize-button')
  readonly statusChip: Locator = this.page.getByTestId('shipment-detail-status-chip')

  constructor(readonly page: Page) {}

  async finalize() {
    await this.finalizeButton.click()
  }
}
