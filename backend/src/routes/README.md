# Routes

## 1. Overview

The Routes directory contains the central route configuration for the EduMesh backend.

It organizes and registers API routes exposed by the different feature modules.

Instead of defining all application endpoints in a single file, EduMesh follows a modular routing approach where each feature module manages its own routes.

The central Routes directory brings these module-level routes together and mounts them under the appropriate API paths.

## 2. Responsibilities

The Routes directory is responsible for:

- Registering feature-module routes.
- Organizing API endpoints under a common API structure.
- Mounting module-level routers.
- Maintaining a consistent API base path.
- Keeping route registration separate from business logic.
- Providing a centralized location for API route configuration.
- Supporting a modular and maintainable backend architecture.

## 3. Planned Folder Structure

The directory will follow this structure:

```text
routes/
│
├── README.md
│
└── index.js
```

### File responsibilities

| File | Responsibility |
|---|---|
| `index.js` | Imports and registers the routers from individual feature modules. |

The `index.js` file will be created during implementation.

## 4. API Base Path

All EduMesh backend API endpoints will use a common API prefix.

Proposed base path:

`/api`

Individual feature routes will be mounted under their respective paths.

Examples:

| Feature Module | Proposed Base Path |
|---|---|
| Authentication | `/api/auth` |
| Users | `/api/users` |
| Learning Hub | `/api/learning-hub` |
| Resources | `/api/resources` |
| Reviews | `/api/reviews` |
| Ratings | `/api/ratings` |
| Quizzes | `/api/quizzes` |
| Progress | `/api/progress` |
| Notifications | `/api/notifications` |

These paths are provisional and will be finalized during API implementation and frontend integration.

## 5. Route Registration

Each feature module will define its own routes.

The central route index will import these routers and register them with Express.

Conceptual example:

```javascript
import { Router } from "express";

import authRoutes from "../modules/auth/auth.routes.js";
import userRoutes from "../modules/users/users.routes.js";
import resourceRoutes from "../modules/resources/resources.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/resources", resourceRoutes);

export default router;
```

This example demonstrates the intended routing pattern. Additional feature routers will be registered as their modules are implemented.

## 6. Modular Routing Architecture

EduMesh uses feature-based routing.

Each module is responsible for defining the endpoints associated with its functionality.

For example:

- The Auth module defines authentication endpoints.
- The Resources module defines resource-related endpoints.
- The Reviews module defines moderation endpoints.
- The Quizzes module defines quiz-related endpoints.
- The Notifications module defines notification endpoints.

The central Routes directory does not contain the business logic for these features.

It only brings their routers together.

## 7. Integration With Other Backend Layers

### Feature Modules

Individual feature modules provide their own route definitions.

The central route index imports and mounts these routers.

### Middleware

Authentication, authorization, validation, and other middleware can be applied to routes or route groups.

### Controllers

Module-level routes connect HTTP requests to the appropriate controllers.

### Application Entry Point

The Express application imports the central router and mounts it under the `/api` prefix.

## 8. Request Flow

A typical API request follows this structure:

1. The frontend sends an HTTP request.
2. Express receives the request.
3. The application-level API router receives the request.
4. The central route index directs it to the appropriate feature router.
5. The feature router applies the required middleware.
6. The request reaches the relevant controller.
7. The controller calls the service layer.
8. The service performs the required business logic.
9. The response is returned to the frontend.

## 9. Development Guidelines

- Keep route definitions inside their respective feature modules.
- Use the central route index only for router registration.
- Follow a consistent API base path.
- Avoid placing business logic inside route files.
- Apply authentication and authorization middleware where required.
- Use clear and consistent endpoint naming.
- Keep API paths coordinated with frontend requirements.
- Export routers properly so they can be registered by the central index.
- Maintain consistency across all feature modules.

## 10. Testing

The routing layer should be tested for:

- Correct registration of feature routers.
- Correct API base paths.
- Successful routing to the intended controllers.
- Handling requests to undefined endpoints.
- Correct application of route-level middleware.
- Consistent HTTP responses for registered and unregistered routes.

## 11. Development Notes

- The central route index will be the single registration point for feature-module routers.
- Each feature module will maintain its own route file.
- All routes will be mounted through the Express application.
- API paths will follow the agreed EduMesh API conventions.
- New feature modules must be registered in the central route index.
- Route changes must be coordinated with frontend API integration.

---

**The Routes directory acts as the central API routing entry point, connecting incoming HTTP requests to the appropriate feature modules without mixing routing configuration with business logic.**
