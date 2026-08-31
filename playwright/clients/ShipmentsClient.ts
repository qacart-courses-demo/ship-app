import type { Page } from '@playwright/test'

export type DraftShipmentData = {
  senderName: string
  senderPhone: string
  senderCountry: string
  senderCity: string
  senderStreet: string
  senderPostalCode: string
  receiverName: string
  receiverPhone: string
  receiverCountry: string
  receiverCity: string
  receiverStreet: string
  receiverPostalCode: string
  weight: number
  length: number
  width: number
  height: number
  itemDescription: string
  shipmentType: string
  serviceType: string
  pickupMethod: string
  signatureRequired: boolean
  containsLiquid: boolean
  insurance: boolean
  packaging: boolean
  baseCost: number
  totalCost: number
  insuranceCost: number
  signatureCost: number
  packagingCost: number
}

export class ShipmentsClient {
  static async createDraft(page: Page, data: DraftShipmentData) {
    return page.request.post('/api/shipments', { data })
  }
}
