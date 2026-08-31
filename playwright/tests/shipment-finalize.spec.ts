import { test, expect } from '@playwright/test'
import { AuthClient, type LoginCredentials } from '../clients/AuthClient'
import { ShipmentsClient, type DraftShipmentData } from '../clients/ShipmentsClient'
import { ShipmentsPage } from '../pages/ShipmentsPage'
import { ShipmentDetailPage } from '../pages/ShipmentDetailPage'

test('finalizes a draft shipment from the shipments table', async ({ page }) => {
  const shipmentsPage = new ShipmentsPage(page)
  const shipmentDetailPage = new ShipmentDetailPage(page)

  const credentials: LoginCredentials = {
    email: 'jor@qacart.com',
    password: 'Test@1234',
  }

  const draftData: DraftShipmentData = {
    senderName: 'Ahmad Khalil',
    senderPhone: '0791234567',
    senderCountry: 'Jordan',
    senderCity: 'Amman',
    senderStreet: 'King Abdullah II Street',
    senderPostalCode: '11110',
    receiverName: 'Sara Al-Zoubi',
    receiverPhone: '0799876543',
    receiverCountry: 'Jordan',
    receiverCity: 'Irbid',
    receiverStreet: 'Al-Hosn Street',
    receiverPostalCode: '21110',
    weight: 5,
    length: 20,
    width: 15,
    height: 10,
    itemDescription: '',
    shipmentType: 'Domestic',
    serviceType: 'domestic_standard',
    pickupMethod: 'home',
    signatureRequired: true,
    containsLiquid: false,
    insurance: false,
    packaging: false,
    baseCost: 29.5,
    totalCost: 34.5,
    insuranceCost: 0,
    signatureCost: 5,
    packagingCost: 0,
  }

  let shipmentId: number

  await test.step(
    'Log in via API',
    async () => {
      const loginResponse = await AuthClient.login(page, credentials)
      expect(loginResponse.ok()).toBeTruthy()
    },
    { box: true }
  )

  await test.step(
    'Create a draft shipment via API',
    async () => {
      const draftResponse = await ShipmentsClient.createDraft(page, draftData)
      expect(draftResponse.ok()).toBeTruthy()
      const shipment = await draftResponse.json()
      shipmentId = shipment.id
    },
    { box: true }
  )

  await test.step(
    'Open the draft from the shipments table',
    async () => {
      await shipmentsPage.goto()
      await shipmentsPage.viewShipment(shipmentId)
      await expect(page).toHaveURL(`/shipments/${shipmentId}`)
    },
    { box: true }
  )

  await test.step(
    'Finalize the shipment',
    async () => {
      await shipmentDetailPage.finalize()
    },
    { box: true }
  )

  await test.step(
    'Verify the shipment was finalized',
    async () => {
      await expect(shipmentDetailPage.statusChip).toContainText('Finalized')
      await expect(shipmentDetailPage.finalizeButton).toBeHidden()
    },
    { box: true }
  )
})
