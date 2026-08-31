import { test, expect } from '@playwright/test'
import { LoginPage, type LoginFormData } from '../pages/LoginPage'
import {
  ShipmentFormPage,
  type ShipmentReceiverData,
  type ShipmentPackageData,
} from '../pages/ShipmentFormPage'
import { ShipmentsPage } from '../pages/ShipmentsPage'

test('creates a domestic shipment from Jordan to Jordan and saves it as a draft', async ({ page }) => {
  const loginPage = new LoginPage(page)
  const shipmentFormPage = new ShipmentFormPage(page)
  const shipmentsPage = new ShipmentsPage(page)

  const loginData: LoginFormData = {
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

  await loginPage.goto()
  await loginPage.fillForm(loginData)
  await loginPage.submit()

  await expect(page).toHaveURL('/')
  await shipmentFormPage.fillReceiver(receiverData)
  await shipmentFormPage.fillPackage(packageData)
  await shipmentFormPage.selectService('domestic_standard')
  await shipmentFormPage.saveAsDraft()

  await expect(page).toHaveURL(/\/shipments\?success=true/)
  await expect(shipmentsPage.successBanner).toBeVisible()
  await expect(shipmentsPage.successBanner).toContainText('Shipment saved successfully!')
})
