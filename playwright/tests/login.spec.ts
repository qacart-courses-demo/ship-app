import { test, expect } from '@playwright/test'
import { LoginPage, type LoginFormData } from '../pages/LoginPage'
import { HomePage } from '../pages/HomePage'

test('signs in with valid credentials and lands on the shipment composer', async ({ page }) => {
  const loginPage = new LoginPage(page)
  const homePage = new HomePage(page)

  const testData: LoginFormData = {
    email: 'jor@qacart.com',
    password: 'Test@1234',
  }

  await test.step(
    'Sign in with valid credentials',
    async () => {
      await loginPage.goto()
      await loginPage.fillForm(testData)
      await loginPage.submit()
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
