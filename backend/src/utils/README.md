# Utils

## 1. Overview

The Utils directory contains reusable utility functions and helper classes used throughout the EduMesh backend.

These utilities provide common functionality that may be required by multiple feature modules, controllers, services, and middleware components.

Instead of repeatedly implementing the same helper logic in different parts of the application, shared utilities allow us to maintain reusable, consistent, and organized code.

The Utils directory focuses on general-purpose backend functionality rather than feature-specific business logic.

## 2. Responsibilities

The Utils directory is responsible for:

- Providing reusable helper functions.
- Supporting consistent error creation and handling.
- Simplifying asynchronous controller operations.
- Reducing repeated code across backend modules.
- Providing common functionality that can be shared across the application.
- Keeping utility logic separate from feature-specific business logic.

## 3. Planned Folder Structure

The directory will initially follow this structure:

```text
utils/
│
├── README.md
│
├── ApiError.js
│
└── asyncHandler.js
```

Additional utility files may be introduced when a genuine shared requirement arises.

### File responsibilities

| File | Responsibility |
|---|---|
| `ApiError.js` | Defines a reusable custom API error class. |
| `asyncHandler.js` | Provides a helper for handling asynchronous Express route handlers. |

These files will be created during implementation.

## 4. ApiError.js

The `ApiError.js` utility will provide a centralized way to create structured application errors.

It may be used when a service or controller needs to report an expected application error.

Examples include:

- Resource not found.
- Invalid request data.
- Unauthorized access.
- Forbidden operation.
- Duplicate record.
- Validation failure.

The custom error class may contain:

- Error message.
- HTTP status code.
- Optional additional error information.

This utility will work together with the centralized error-handling middleware.

## 5. asyncHandler.js

The `asyncHandler.js` utility will simplify handling asynchronous Express route handlers.

Since backend controllers frequently perform asynchronous operations, such as database queries through Prisma ORM, errors from asynchronous operations must be forwarded to Express error-handling middleware.

The async handler will provide a reusable wrapper that forwards rejected promises to the error-handling pipeline.

This avoids repeating asynchronous error-handling logic in every controller.

## 6. Integration With Other Backend Layers

### Controllers

Controllers may use `asyncHandler.js` to handle asynchronous route-handler errors.

They may also use `ApiError.js` to generate structured application errors.

### Services

Services may use `ApiError.js` when business rules or database-related operations require an application error to be raised.

### Middleware

The centralized error-handling middleware processes errors generated using the custom error utility.

### Feature Modules

Feature modules may import shared utilities whenever common functionality is required.

## 7. Development Guidelines

- Keep utilities reusable and independent of individual feature modules.
- Avoid placing feature-specific business logic inside this directory.
- Use clear and descriptive file names.
- Export utilities properly so other modules can import them.
- Avoid duplicating functionality already available in existing utilities.
- Keep utility functions focused on a single responsibility.
- Document complex utility behavior when necessary.
- Follow JavaScript ES Module conventions.

## 8. Error Handling Guidelines

- Use structured application errors where appropriate.
- Include meaningful error messages.
- Use suitable HTTP status codes.
- Avoid exposing sensitive internal information.
- Forward unexpected errors to the centralized error handler.
- Maintain consistent error responses across the backend.

## 9. Testing

The utilities should be tested for:

### ApiError.js

- Creating an error with a custom message.
- Assigning the correct HTTP status code.
- Preserving additional error information when supported.
- Ensuring that custom errors can be identified by the error handler.

### asyncHandler.js

- Handling successful asynchronous route handlers.
- Forwarding rejected promises to Express error middleware.
- Handling asynchronous failures correctly.

## 10. Development Notes

- Keep shared helper functionality inside this directory.
- Use `ApiError.js` for reusable application error creation.
- Use `asyncHandler.js` to simplify asynchronous route-handler error forwarding.
- Reuse utilities instead of duplicating common logic.
- Keep utility files independent of feature-specific business logic.
- Coordinate custom error behavior with the centralized error handler.

---

**The Utils directory provides shared helper functionality that keeps the EduMesh backend clean, reusable, and consistent.**
