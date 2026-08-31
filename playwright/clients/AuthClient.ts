import type { Page } from '@playwright/test'

export type LoginCredentials = {
  email: string
  password: string
}

export class AuthClient {
  static async login(page: Page, credentials: LoginCredentials) {
    return page.request.post('/api/auth/login', { data: credentials })
  }
}
