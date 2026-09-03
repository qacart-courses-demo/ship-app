import type { Locator, Page } from '@playwright/test'

export type RegisterFormData = {
  email: string
  password: string
  confirmPassword: string
  fullName: string
  phone: string
  country: string
  city: string
  postalCode: string
  street: string
}

export class RegisterPage {
  readonly emailInput: Locator = this.page.getByTestId('register-email-input')
  readonly passwordInput: Locator = this.page.getByTestId('register-password-input')
  readonly confirmPasswordInput: Locator = this.page.getByTestId('register-confirm-password-input')
  readonly fullNameInput: Locator = this.page.getByTestId('register-full-name-input')
  readonly phoneInput: Locator = this.page.getByTestId('register-phone-input')
  readonly countrySelect: Locator = this.page.getByTestId('register-country-select')
  readonly cityInput: Locator = this.page.getByTestId('register-city-input')
  readonly postalCodeInput: Locator = this.page.getByTestId('register-postal-code-input')
  readonly streetInput: Locator = this.page.getByTestId('register-street-input')
  readonly submitButton: Locator = this.page.getByTestId('register-submit-button')

  constructor(readonly page: Page) {}

  async goto() {
    await this.page.goto('/register')
  }

  async fillForm(data: RegisterFormData) {
    await this.emailInput.fill(data.email)
    await this.passwordInput.fill(data.password)
    await this.confirmPasswordInput.fill(data.confirmPassword)
    await this.fullNameInput.fill(data.fullName)
    await this.phoneInput.fill(data.phone)
    await this.countrySelect.selectOption(data.country)
    await this.cityInput.fill(data.city)
    await this.postalCodeInput.fill(data.postalCode)
    await this.streetInput.fill(data.street)
  }

  async submit() {
    await this.submitButton.click()
  }
}
