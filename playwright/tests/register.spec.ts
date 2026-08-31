import { test, expect } from '@playwright/test'
import { RegisterPage, type RegisterFormData } from '../pages/RegisterPage'
import { HomePage } from '../pages/HomePage'

test('registers a new user and lands on the shipment composer', async ({ page }) => {
  const registerPage = new RegisterPage(page)
  const homePage = new HomePage(page)

  const testData: RegisterFormData = {
    email: `automation.${Date.now()}@qacart.com`,
    password: 'Test@1234',
    confirmPassword: 'Test@1234',
    fullName: 'Automation Tester',
    phone: '0791234567',
    country: 'Jordan',
    city: 'Amman',
    postalCode: '11183',
    street: 'King Abdullah Street',
  }

  await test.step(
    'Register a new account',
    async () => {
      await registerPage.goto()
      await registerPage.fillForm(testData)
      await registerPage.submit()
    },
    { box: true }
  )

  await test.step(
    'Verify the shipment composer is shown',
    async () => {
      await expect(homePage.heading).toBeVisible()
      await expect(homePage.heading).toContainText('Create a New Shipment')
    },
    { box: true }
  )
})
