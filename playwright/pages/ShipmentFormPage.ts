import type { Locator, Page } from '@playwright/test'

export type ShipmentReceiverData = {
  name: string
  phone: string
  country: string
  city: string
  postalCode: string
}

export type ShipmentPackageData = {
  weight: string
  length: string
  width: string
  height: string
}

export class ShipmentFormPage {
  readonly receiverNameInput: Locator = this.page.getByTestId('shipment-receiver-name-input')
  readonly receiverPhoneInput: Locator = this.page.getByTestId('shipment-receiver-phone-input')
  readonly receiverCountrySelect: Locator = this.page.getByTestId('shipment-receiver-country-select')
  readonly receiverCityInput: Locator = this.page.getByTestId('shipment-receiver-city-input')
  readonly receiverPostalCodeInput: Locator = this.page.getByTestId('shipment-receiver-postal-code-input')
  readonly weightInput: Locator = this.page.getByTestId('shipment-weight-input')
  readonly lengthInput: Locator = this.page.getByTestId('shipment-length-input')
  readonly widthInput: Locator = this.page.getByTestId('shipment-width-input')
  readonly heightInput: Locator = this.page.getByTestId('shipment-height-input')
  readonly saveDraftButton: Locator = this.page.getByTestId('shipment-save-draft-button')

  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto('/')
  }

  async fillReceiver(data: ShipmentReceiverData) {
    await this.receiverCountrySelect.selectOption(data.country)
    await this.receiverNameInput.fill(data.name)
    await this.receiverPhoneInput.fill(data.phone)
    await this.receiverCityInput.fill(data.city)
    await this.receiverPostalCodeInput.fill(data.postalCode)
  }

  async fillPackage(data: ShipmentPackageData) {
    await this.weightInput.fill(data.weight)
    await this.lengthInput.fill(data.length)
    await this.widthInput.fill(data.width)
    await this.heightInput.fill(data.height)
  }

  serviceRadio(serviceId: string): Locator {
    return this.page.getByTestId(`shipment-service-${serviceId}-radio`)
  }

  async selectService(serviceId: string) {
    await this.serviceRadio(serviceId).check()
  }

  async saveAsDraft() {
    await this.saveDraftButton.click()
  }
}
