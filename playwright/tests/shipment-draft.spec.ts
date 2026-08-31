import { test, expect } from '@playwright/test'
import { AuthClient, type LoginCredentials } from '../clients/AuthClient'
import {
  ShipmentFormPage,
  type ShipmentReceiverData,
  type ShipmentPackageData,
} from '../pages/ShipmentFormPage'
import { ShipmentsPage } from '../pages/ShipmentsPage'

test('creates a domestic shipment from Jordan to Jordan and saves it as a draft', async ({ page }) => {
  const shipmentFormPage = new ShipmentFormPage(page)
  const shipmentsPage = new ShipmentsPage(page)

  const credentials: LoginCredentials = {
    email: 'jor@qacart.com',
    password: 'Test@1234',
  }

  const receiverData: ShipmentReceiverData = {
    name: 'Sara Al-Zoubi',
    phone: '0799876543',
    country: 'Jordan',
    city: 'Irbid',
    postalCode: '21110',
  }

  const packageData: ShipmentPackageData = {
    weight: '5',
    length: '20',
    width: '15',
    height: '10',
  }

  await test.step(
    'Log in via API',
    async () => {
      const loginResponse = await AuthClient.login(page, credentials)
      expect(loginResponse.ok()).toBeTruthy()
    },
    { box: true }
  )

  await test.step(
    'Fill in receiver and package details',
    async () => {
      await shipmentFormPage.goto()
      await shipmentFormPage.fillReceiver(receiverData)
      await shipmentFormPage.fillPackage(packageData)
    },
    { box: true }
  )

  await test.step(
    'Select a domestic service',
    async () => {
      await shipmentFormPage.selectService('domestic_standard')
    },
    { box: true }
  )

  await test.step(
    'Save the shipment as a draft',
    async () => {
      await shipmentFormPage.saveAsDraft()
    },
    { box: true }
  )

  await test.step(
    'Verify the draft was saved',
    async () => {
      await expect(page).toHaveURL(/\/shipments\?success=true/)
      await expect(shipmentsPage.successBanner).toBeVisible()
      await expect(shipmentsPage.successBanner).toContainText('Shipment saved successfully!')
    },
    { box: true }
  )
})
