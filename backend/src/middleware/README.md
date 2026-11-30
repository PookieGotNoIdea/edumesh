# Middleware

## 1. Overview

The Middleware directory contains shared Express.js middleware functions used throughout the EduMesh backend.

Middleware functions execute during the request-response cycle. They can inspect incoming requests, perform authentication and authorization checks, validate request data, handle errors, and pass control to the next middleware or route handler.

Instead of repeating common functionality inside individual feature modules, shared middleware provides a centralized and reusable approach to handling cross-cutting backend operations.

## 2. Responsibilities

The Middleware layer is responsible for:

- Authenticating incoming requests.
- Verifying JWT-based user sessions.
- Restricting access to protected routes.
- Checking user permissions where required.
- Validating incoming request data where shared validation middleware is used.
- Handling errors consistently across the application.
- Handling requests to undefined routes.
- Maintaining a consistent request-processing flow.

## 3. Planned Folder Structure

The directory will follow this structure:

```text
middleware/
│
├── README.md
│
├── authenticate.js
│
├── authorize.js
│
├── validateRequest.js
│
├── errorHandler.js
│
└── notFound.js
```

### File responsibilities

| File | Responsibility |
|---|---|
| `authenticate.js` | Verifies the user's authentication token and identifies the authenticated user. |
| `authorize.js` | Checks whether the authenticated user has permission to perform an operation. |
| `validateRequest.js` | Provides reusable request-validation middleware. |
| `errorHandler.js` | Handles application errors and sends consistent error responses. |
| `notFound.js` | Handles requests for undefined API routes. |

These files will be created during implementation.

## 4. Authentication Middleware

The authentication middleware protects routes that require a logged-in user.

It will:

- Retrieve the JWT from the configured HTTP-only cookie.
- Verify the token using the backend JWT secret.
- Extract the authenticated user's identity.
- Attach the authenticated user information to the request object.
- Pass control to the next middleware or route handler when authentication succeeds.

If authentication fails, the middleware will return an appropriate error response.

Authentication logic will be shared by protected routes across the backend.

## 5. Authorization Middleware

The authorization middleware determines whether an authenticated user is allowed to perform a particular operation.

It will:

- Read the authenticated user's information.
- Check the required permission or role.
- Allow authorized requests to continue.
- Reject requests from users who do not have the required permissions.

For example:

- Regular students can access permitted student features.
- Only authorized reviewers can perform resource moderation actions.
- Users cannot access operations outside their assigned permissions.

The final role and permission model will be confirmed during implementation.

## 6. Request Validation Middleware

The request-validation middleware provides a reusable mechanism for validating incoming request data.

It may be used to validate:

- Request body data.
- URL parameters.
- Query parameters.

The middleware will:

- Receive the relevant validation schema.
- Validate incoming request data.
- Allow valid requests to continue.
- Return an appropriate validation error when the input is invalid.

Zod may be used as the validation library, subject to confirmation during implementation.

Feature-specific validation schemas will remain inside their respective modules.

## 7. Error Handling Middleware

The error-handling middleware provides centralized error handling for the Express application.

It will:

- Receive errors passed through the Express request pipeline.
- Identify known application errors.
- Return consistent HTTP status codes.
- Provide structured error responses.
- Prevent sensitive internal error details from being exposed in production.
- Log unexpected server errors where appropriate.

The middleware will help maintain consistent error responses across all feature modules.

## 8. Not Found Middleware

The not-found middleware handles requests that do not match any registered API route.

It will:

- Identify unmatched requests.
- Generate an appropriate not-found error.
- Pass the error to the centralized error handler.

This ensures that undefined routes return a consistent response instead of an unexpected server error.

## 9. Request Processing Flow

The middleware layer participates in the Express request-response lifecycle.

A typical protected API request may follow this flow:

1. A client sends an HTTP request.
2. Express receives the request.
3. Authentication middleware verifies the user's session.
4. Authorization middleware checks the user's permissions, when required.
5. Request-validation middleware validates incoming data, when required.
6. The request reaches the appropriate route handler and controller.
7. The controller calls the relevant service.
8. The response is returned to the client.
9. If an error occurs, the centralized error handler processes it.

The exact middleware sequence will depend on the route and operation.

## 10. Integration With Other Backend Layers

### Routes

Routes apply the required middleware to individual endpoints or route groups.

### Controllers

Controllers receive requests after the required middleware checks have been completed.

### Feature Modules

All feature modules can reuse shared middleware rather than implementing duplicate authentication, authorization, and error-handling logic.

### Configuration

Authentication middleware uses backend configuration values such as the JWT secret.

### Application Entry Point

The Express application registers middleware in the correct order so that requests pass through the intended processing pipeline.

## 11. Security Considerations

- JWT verification must use the configured backend secret.
- Authentication must be enforced on protected endpoints.
- Authorization must be checked on the backend.
- HTTP-only authentication cookies must not be exposed to frontend JavaScript.
- Sensitive error details must not be returned to clients in production.
- Validation must happen before untrusted input reaches business logic.
- Users must not be able to bypass role or permission checks.
- Middleware must not expose private information through error responses.

## 12. Testing

The middleware layer should be tested for:

- Successful authentication.
- Missing authentication tokens.
- Invalid or expired JWTs.
- Successful authorization.
- Unauthorized access attempts.
- Valid request data.
- Invalid request data.
- Centralized error handling.
- Requests to undefined routes.
- Consistent error response structures.

## 13. Development Notes

- Keep shared middleware inside this directory.
- Avoid duplicating middleware logic across feature modules.
- Keep middleware focused on request-processing responsibilities.
- Use `next()` appropriately to continue the Express request pipeline.
- Follow Express error-handling conventions.
- Reuse centralized backend configuration.
- Keep authentication and authorization responsibilities separate.
- Ensure middleware is registered in the correct order.
- Coordinate middleware behavior with route definitions.

---

**The Middleware layer provides reusable request-processing functionality across EduMesh, keeping authentication, authorization, validation, and error handling consistent throughout the backend.**
