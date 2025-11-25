describe('NestJS API Tests', () => {
  beforeEach(() => {
    // Optional: Reset test data before each test
  })

  it('should test the root endpoint', () => {
    cy.apiRequest('GET', '/api/')
      .then((response) => {
        expect(response.status).to.equal(200)
        // Adjust this based on what your root endpoint returns
        expect(response.body).to.include('Hello World')
      })
  })

  it('should test users API', () => {
    cy.apiRequest('GET', '/api/users')
      .then((response) => {
        expect(response.status).to.equal(200)
        expect(response.body).to.be.an('array')
      })
  })

  it('should create a new user', () => {
  const userData = {
    name: 'Test User',
    email: `test-${Date.now()}@example.com`, // Unique email using timestamp
    password: 'password123'
  }

  cy.apiRequest('POST', '/api/users', userData)
    .then((response) => {
      expect(response.status).to.equal(201)
      expect(response.body).to.have.property('id')
      expect(response.body.name).to.equal(userData.name)
      expect(response.body.email).to.equal(userData.email)
    })
})
})