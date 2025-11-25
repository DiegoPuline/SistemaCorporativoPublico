/// <reference types="cypress" />

// Interfaces para type safety
interface User {
  id: number;
  name: string;
  email: string;
}

interface CreateUserRequest {
  name: string;
  email: string;
  password: string;
}

declare global {
  namespace Cypress {
    interface Chainable {
      apiRequest(method: string, url: string, body?: any): Chainable<any>
      createUser(userData: CreateUserRequest): Chainable<any>
      deleteUser(userId: string): Chainable<any>
    }
  }
}

Cypress.Commands.add('apiRequest', (method, url, body = null) => {
  return cy.request({
    method,
    url,
    body,
    failOnStatusCode: false
  })
})

Cypress.Commands.add('createUser', (userData) => {
  return cy.request('POST', '/api/users', userData)
})

Cypress.Commands.add('deleteUser', (userId) => {
  return cy.request('DELETE', `/api/users/${userId}`)
})

export {}