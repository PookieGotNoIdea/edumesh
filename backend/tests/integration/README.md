# Integration Tests

## 1. Overview

The Integration Tests directory contains automated tests that verify whether different components of the EduMesh backend work correctly together.

Unlike unit tests, which focus on individual functions or components, integration tests examine interactions between multiple backend layers and modules.

These tests help ensure that API routes, middleware, controllers, services, Prisma ORM, and the PostgreSQL database communicate and operate as expected.

The purpose of integration testing is to identify issues that may occur when independently developed backend components interact with each other.

## 2. Responsibilities

The Integration Tests directory is responsible for:

- Testing backend API endpoints.
- Verifying interactions between routes, controllers, and services.
- Testing middleware integration.
- Verifying Prisma ORM and PostgreSQL interactions.
- Testing authentication and authorization workflows.
- Checking complete feature workflows.
- Validating API response structures and HTTP status codes.
- Identifying integration issues between backend modules.

## 3. Planned Folder Structure

The directory will initially follow this structure:

```text
integration/
│
└── README.md
```

As implementation progresses, test files will be organized according to the backend modules and their API workflows.

A possible future structure is:

```text
integration/
│
├── auth/
│   └── auth.api.test.js
│
├── users/
│   └── users.api.test.js
│
├── resources/
│   └── resources.api.test.js
│
├── reviews/
│   └── reviews.api.test.js
│
├── ratings/
│   └── ratings.api.test.js
│
├── quizzes/
│   └── quizzes.api.test.js
│
├── progress/
│   └── progress.api.test.js
│
└── notifications/
    └── notifications.api.test.js
```

This is an illustrative structure. Actual test directories and files will be introduced as the corresponding API endpoints are implemented.

## 4. Testing Scope

Integration tests will focus on verifying interactions between different backend components.

### Authentication Module

Possible test cases include:

- Student registration through the API.
- Login using valid credentials.
- Rejection of invalid login credentials.
- Authentication using JWT cookies.
- Retrieving the currently authenticated student.
- Logging out and clearing the authentication cookie.
- Accessing protected routes with valid authentication.

### Users Module

Possible test cases include:

- Retrieving the authenticated student's profile.
- Updating profile information.
- Handling invalid profile updates.
- Preventing unauthorized access to another student's information.

### Resources Module

Possible test cases include:

- Submitting a learning resource.
- Retrieving available resources.
- Retrieving a student's contributed resources.
- Updating resource information.
- Handling invalid resource submissions.
- Verifying resource ownership restrictions.

### Reviews Module

Possible test cases include:

- Retrieving pending resource submissions.
- Approving a resource.
- Rejecting a resource.
- Requesting changes to a resource.
- Preventing unauthorized moderation operations.
- Verifying resource status updates after moderation.

### Ratings Module

Possible test cases include:

- Submitting a resource rating.
- Updating an existing rating.
- Retrieving resource rating information.
- Calculating aggregate ratings.
- Preventing duplicate active ratings.

### Quizzes Module

Possible test cases include:

- Retrieving available quizzes.
- Retrieving quiz questions.
- Submitting quiz attempts.
- Evaluating submitted answers.
- Calculating quiz scores.
- Retrieving student quiz results.

### Progress Module

Possible test cases include:

- Retrieving student progress information.
- Retrieving quiz-related progress.
- Calculating progress statistics using recorded activity.
- Handling students without recorded learning activity.
- Preventing unauthorized progress access.

### Notifications Module

Possible test cases include:

- Creating notifications following relevant platform events.
- Retrieving student notifications.
- Retrieving unread notification counts.
- Marking notifications as read.
- Preventing unauthorized notification access.

These test cases will be implemented according to the final feature requirements and API contracts.

## 5. Testing Tools

The following tools are proposed for integration testing:

| Tool | Purpose |
|---|---|
| Jest or Vitest | Executes automated integration tests. |
| Supertest | Sends HTTP requests to the Express application and verifies responses. |
| Prisma Client | Interacts with PostgreSQL through Prisma ORM. |
| PostgreSQL | Provides the database environment for integration testing. |

The final testing framework and dependencies will be selected during backend setup.

## 6. API Testing

Integration tests will verify that backend API endpoints behave as expected.

Tests should examine:

- HTTP request methods.
- API endpoint paths.
- HTTP status codes.
- Response structures.
- Response data.
- Authentication requirements.
- Authorization restrictions.
- Validation behavior.
- Error responses.

The tests will verify that the frontend can interact with the backend through the agreed API contracts.

## 7. Database Integration Testing

Since EduMesh uses PostgreSQL and Prisma ORM, database integration testing is an important part of the testing process.

Tests should verify:

- Successful database record creation.
- Correct record retrieval.
- Successful record updates.
- Correct record deletion where supported.
- Database model relationships.
- Foreign-key constraints.
- Unique constraints.
- Transaction behavior where applicable.
- Correct persistence of application data.

A dedicated test database should be used for integration tests.

Test data should be isolated and cleaned up appropriately to ensure that tests remain repeatable.

## 8. Authentication and Authorization Testing

Integration testing should verify that authentication and authorization work correctly across the application.

Examples include:

- Successful student registration.
- Successful login.
- JWT cookie creation.
- Access to protected endpoints with valid authentication.
- Rejection of requests without authentication.
- Rejection of invalid or expired tokens.
- Successful logout.
- Prevention of unauthorized moderation actions.
- Prevention of access to another student's private information.

These tests help verify that security middleware is correctly integrated with the API routes.

## 9. Testing Complete Workflows

Integration tests should also verify important end-to-end backend workflows across multiple modules.

### Resource Contribution and Moderation Workflow

1. A student submits a learning resource.
2. The resource is stored with a pending status.
3. An authorized reviewer retrieves the pending submission.
4. The reviewer approves or rejects the resource.
5. The resource status is updated.
6. A notification may be generated for the contributor.

### Quiz and Progress Workflow

1. A student retrieves an available quiz.
2. The student submits answers.
3. The backend evaluates the answers.
4. The quiz score is calculated.
5. The quiz attempt is stored.
6. The Progress module retrieves relevant quiz information.

These workflows help verify that multiple EduMesh modules work together correctly.

## 10. Test Environment

Integration tests must run in a controlled environment.

The test environment should include:

- A dedicated PostgreSQL test database.
- Appropriate environment variables.
- A configured Prisma Client.
- Test-specific application configuration.
- Controlled test data.
- A reliable database cleanup strategy.

Production database credentials and production data must never be used for automated tests.

## 11. Test Execution

The following commands are proposed examples. Actual commands will depend on the testing framework and scripts configured in `package.json`.

```bash
# Run all tests
npm test

# Run integration tests
npm run test:integration

# Run tests with coverage
npm run test:coverage
```

The final commands will be documented after the testing framework is configured.

## 12. Testing Guidelines

- Use a dedicated test database.
- Keep test data isolated.
- Test both successful and unsuccessful API requests.
- Verify HTTP status codes and response structures.
- Include authentication and authorization scenarios.
- Test database interactions using realistic data.
- Clean up test records where appropriate.
- Avoid dependencies on production services or production data.
- Ensure that tests can be executed consistently by team members.
- Keep integration tests updated when API contracts change.

## 13. Development Notes

- Integration tests belong inside the `integration/` directory.
- Organize test files according to backend feature modules.
- Use the `.api.test.js` naming convention where appropriate.
- Use Supertest for HTTP endpoint testing if selected.
- Use a dedicated PostgreSQL test database.
- Verify Prisma ORM and database interactions.
- Test important cross-module workflows.
- Coordinate API test expectations with frontend integration.
- Run relevant integration tests before merging significant backend changes.

---

**The Integration Tests directory verifies that EduMesh backend components work together correctly, ensuring that API endpoints, middleware, services, and database operations function as a connected system.**
