import type { Locator, Page } from '@playwright/test'

export class ShipmentsPage {
  readonly successBanner: Locator = this.page.getByTestId('shipments-success-banner')
  readonly promoDialog: Locator = this.page.getByRole('dialog', { name: 'Special Offer!' })
  readonly promoCloseButton: Locator = this.promoDialog.getByRole('button', { name: 'Close' })

  constructor(readonly page: Page) {}

  async goto() {
    // The promo overlay appears unpredictably (~50% of visits) and would
    // otherwise intercept clicks on the table beneath it.
    await this.page.addLocatorHandler(this.promoDialog, async () => {
      await this.promoCloseButton.click()
    })
    await this.page.goto('/shipments')
  }

  rowActionsButton(shipmentId: number): Locator {
    return this.page.getByTestId(`shipments-row-${shipmentId}-actions-button`)
  }

  rowViewLink(shipmentId: number): Locator {
    return this.page.getByTestId(`shipments-row-${shipmentId}-view-link`)
  }

  async viewShipment(shipmentId: number) {
    await this.rowActionsButton(shipmentId).click()
    await this.rowViewLink(shipmentId).click()
  }
}
