describe('Users API', () => {
  const baseUrl = 'http://localhost:3000/api';

  // Interfaces para type safety
  interface User {
    id: number;
    name: string;
    email: string;
    createdAt?: string;
    updatedAt?: string;
  }

  interface CreateUserRequest {
    name: string;
    email: string;
    password: string;
  }

  interface UpdateUserRequest {
    name?: string;
    email?: string;
    password?: string;
  }

  // Helper function to generate unique emails
  const generateUniqueEmail = (prefix: string): string => {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substring(2, 10)}@example.com`;
  };

  beforeEach(() => {
    // Clean up ALL test users before each test
    cy.request('GET', `${baseUrl}/users`).then((response) => {
      const testUsers = response.body.filter((user: User) => 
        user.email.includes('@example.com')
      );
      testUsers.forEach((user: User) => {
        cy.request('DELETE', `${baseUrl}/users/${user.id}`);
      });
    });
  });

  describe('POST /users', () => {
    it('should create a new user successfully', () => {
      const userData: CreateUserRequest = {
        name: 'Test User',
        email: generateUniqueEmail('test'),
        password: 'password123'
      };

      cy.request('POST', `${baseUrl}/users`, userData)
        .then((response) => {
          expect(response.status).to.equal(201);
          expect(response.body).to.have.property('id');
          expect(response.body.name).to.equal(userData.name);
          expect(response.body.email).to.equal(userData.email);
          // Password should not be returned in the response
          expect(response.body).to.not.have.property('password');
        });
    });

    it('should not create user with duplicate email', () => {
      const uniqueEmail = generateUniqueEmail('duplicate');
      const userData: CreateUserRequest = {
        name: 'Test User',
        email: uniqueEmail,
        password: 'password123'
      };

      // Create first user
      cy.request('POST', `${baseUrl}/users`, userData);

      // Try to create second user with same email
      cy.request({
        method: 'POST',
        url: `${baseUrl}/users`,
        body: userData,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.equal(409);
      });
    });

    it('should validate required fields', () => {
      const invalidUserData = {
        name: '',
        email: 'invalid-email',
        password: '123' // Too short
      };

      cy.request({
        method: 'POST',
        url: `${baseUrl}/users`,
        body: invalidUserData,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.equal(400);
      });
    });

    it('should validate email format', () => {
      const invalidUserData: CreateUserRequest = {
        name: 'Test User',
        email: 'invalid-email-format',
        password: 'password123'
      };

      cy.request({
        method: 'POST',
        url: `${baseUrl}/users`,
        body: invalidUserData,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.equal(400);
      });
    });

    it('should validate password length', () => {
      const invalidUserData: CreateUserRequest = {
        name: 'Test User',
        email: generateUniqueEmail('shortpass'),
        password: '123' // Too short
      };

      cy.request({
        method: 'POST',
        url: `${baseUrl}/users`,
        body: invalidUserData,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.equal(400);
      });
    });
  });

  describe('GET /users', () => {
    it('should list all users', () => {
      cy.request('GET', `${baseUrl}/users`)
        .then((response) => {
          expect(response.status).to.equal(200);
          expect(response.body).to.be.an('array');
        });
    });

    it('should get a specific user by ID', () => {
      const userData: CreateUserRequest = {
        name: 'User to Find',
        email: generateUniqueEmail('findme'),
        password: 'password123'
      };

      cy.request('POST', `${baseUrl}/users`, userData)
        .then((createResponse) => {
          const userId = createResponse.body.id;

          // Then get the user by ID
          cy.request('GET', `${baseUrl}/users/${userId}`)
            .then((getResponse) => {
              expect(getResponse.status).to.equal(200);
              expect(getResponse.body.id).to.equal(userId);
              expect(getResponse.body.name).to.equal(userData.name);
              expect(getResponse.body.email).to.equal(userData.email);
            });
        });
    });

    it('should return 404 for non-existent user', () => {
      cy.request({
        method: 'GET',
        url: `${baseUrl}/users/99999`,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.equal(404);
      });
    });
  });

  describe('PATCH /users/:id', () => {
    it('should update user information', () => {
      const userData: CreateUserRequest = {
        name: 'Original Name',
        email: generateUniqueEmail('update'),
        password: 'password123'
      };

      cy.request('POST', `${baseUrl}/users`, userData)
        .then((createResponse) => {
          const userId = createResponse.body.id;
          const updateData: UpdateUserRequest = {
            name: 'Updated Name',
            email: generateUniqueEmail('updated')
          };

          cy.request('PATCH', `${baseUrl}/users/${userId}`, updateData)
            .then((updateResponse) => {
              expect(updateResponse.status).to.equal(200);
              expect(updateResponse.body.name).to.equal(updateData.name);
              expect(updateResponse.body.email).to.equal(updateData.email);
            });
        });
    });

    it('should return 404 when updating non-existent user', () => {
      const updateData: UpdateUserRequest = {
        name: 'Non-existent User'
      };

      cy.request({
        method: 'PATCH',
        url: `${baseUrl}/users/99999`,
        body: updateData,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.equal(404);
      });
    });
  });

  describe('DELETE /users/:id', () => {
    it('should delete a user', () => {
      const userData: CreateUserRequest = {
        name: 'User to Delete',
        email: generateUniqueEmail('delete'),
        password: 'password123'
      };

      cy.request('POST', `${baseUrl}/users`, userData)
        .then((createResponse) => {
          const userId = createResponse.body.id;

          // Delete the user
          cy.request('DELETE', `${baseUrl}/users/${userId}`)
            .then((deleteResponse) => {
              expect(deleteResponse.status).to.equal(200);
            });

          // Verify user is deleted
          cy.request({
            method: 'GET',
            url: `${baseUrl}/users/${userId}`,
            failOnStatusCode: false
          }).then((getResponse) => {
            expect(getResponse.status).to.equal(404);
          });
        });
    });

    it('should return 404 when deleting non-existent user', () => {
      cy.request({
        method: 'DELETE',
        url: `${baseUrl}/users/99999`,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.equal(404);
      });
    });
  });
});