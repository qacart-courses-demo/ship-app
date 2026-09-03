import type { Locator, Page } from '@playwright/test'

export type LoginFormData = {
  email: string
  password: string
}

export class LoginPage {
  readonly emailInput: Locator = this.page.getByTestId('login-email-input')
  readonly passwordInput: Locator = this.page.getByTestId('login-password-input')
  readonly submitButton: Locator = this.page.getByTestId('login-submit-button')

  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto('/login')
  }

  async fillForm(data: LoginFormData) {
    await this.emailInput.fill(data.email)
    await this.passwordInput.fill(data.password)
  }

  async submit() {
    await this.submitButton.click()
  }
}
