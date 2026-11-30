# Reviews Module

## 1. Overview

The Reviews module manages the review and moderation process for learning resources submitted by students on EduMesh.

When a student contributes a resource, it may require moderation before becoming publicly available. This module provides the backend functionality required for authorized reviewers to inspect submissions and decide whether they should be approved, rejected, or returned for changes.

The module helps maintain the quality, relevance, and reliability of learning materials available on the platform.

## 2. Responsibilities

The Reviews module is responsible for:

- Retrieving resources awaiting moderation.
- Providing resource details to authorized reviewers.
- Processing moderation decisions.
- Approving valid resource submissions.
- Rejecting inappropriate or unsuitable submissions.
- Requesting changes when a submission needs improvement.
- Recording moderation decisions and relevant feedback.
- Ensuring that only authorized users can perform moderation actions.
- Coordinating moderation outcomes with the Resources and Notifications modules.

## 3. Planned Folder Structure

The module will follow a feature-based structure.

```text
reviews/
│
├── README.md
│
├── reviews.routes.js
│
├── reviews.controller.js
│
├── reviews.service.js
│
└── reviews.validation.js
```

### File responsibilities

| File | Responsibility |
|---|---|
| `reviews.routes.js` | Defines moderation-related API routes. |
| `reviews.controller.js` | Handles incoming requests and responses. |
| `reviews.service.js` | Contains moderation business logic. |
| `reviews.validation.js` | Validates moderation requests and input data. |

These files will be created during implementation.

## 4. Moderation Workflow

The moderation process is expected to follow this workflow:

1. A student submits a learning resource.
2. The resource is stored with a pending moderation status.
3. An authorized reviewer retrieves the pending submission.
4. The reviewer examines the resource details.
5. The reviewer chooses an appropriate moderation action.
6. The resource status is updated accordingly.
7. The contributor may receive a notification about the decision.

### Proposed moderation statuses

The following statuses are proposed for coordination with the Resources module:

| Status | Description |
|---|---|
| `PENDING` | The resource is awaiting moderation. |
| `APPROVED` | The resource has passed moderation. |
| `REJECTED` | The resource has been rejected. |
| `NEEDS_CHANGES` | The resource requires changes before approval. |

The final status definitions and allowed transitions will be confirmed during database and API design.

## 5. Moderation Actions

Authorized reviewers may perform the following actions:

### Approve

- Marks a submission as approved.
- Makes the resource eligible for public discovery.
- Records the moderation decision.

### Reject

- Marks a submission as rejected.
- Records the reason for rejection.
- Prevents the resource from appearing as an approved learning resource.

### Request Changes

- Marks a submission as requiring changes.
- Provides feedback explaining what needs improvement.
- Allows the contributor to make corrections and resubmit, subject to the final workflow design.

## 6. API Endpoints

The following endpoints are proposed for the moderation system. These are preliminary API contracts and will be finalized during backend implementation and frontend integration.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/reviews/pending` | Retrieves resources awaiting moderation. |
| `GET` | `/api/reviews/:reviewId` | Retrieves moderation details. |
| `POST` | `/api/reviews/:resourceId/approve` | Approves a resource. |
| `POST` | `/api/reviews/:resourceId/reject` | Rejects a resource. |
| `POST` | `/api/reviews/:resourceId/request-changes` | Requests changes to a resource. |

All moderation endpoints must enforce appropriate authorization.

## 7. Database Relationships

The Reviews module will interact with the database through Prisma ORM.

Potential relationships include:

- A review is associated with the resource being moderated.
- A review records the authorized user who performed the moderation.
- A review may contain feedback or a reason for the moderation decision.
- A resource may have moderation history if resubmission and repeated review are supported.

The exact database models, relations, and history-tracking approach will be finalized while designing `schema.prisma`.

## 8. Validation

The module will validate incoming moderation requests.

Examples include:

- Ensuring that the referenced resource exists.
- Ensuring that the resource is eligible for the requested moderation action.
- Ensuring that the reviewer is authorized.
- Requiring an appropriate reason or feedback where applicable.
- Preventing invalid or repeated status transitions.

Zod may be used for request validation, subject to confirmation during implementation.

## 9. Error Handling

The module should handle errors such as:

- Resource not found.
- Review not found.
- Unauthorized moderation attempt.
- Invalid moderation action.
- Invalid resource status transition.
- Missing rejection reason or feedback.
- Unexpected database errors.

Errors will follow the shared backend error-handling conventions.

## 10. Integration With Other Modules

### Resources Module

The Resources module manages resource records and their status.

The Reviews module handles moderation decisions and coordinates the resulting status updates with the Resources module.

### Users Module

The Users module provides contributor and reviewer account information.

The Reviews module uses this information to associate moderation actions with the responsible user.

### Notifications Module

The Notifications module may notify contributors when their resources are approved, rejected, or returned for changes.

### Authentication Middleware

Authentication and authorization middleware will protect moderation routes and ensure that only permitted users can access moderation functionality.

## 11. Security Considerations

- Only authenticated and authorized users may access moderation operations.
- Regular students must not be able to approve or reject submissions.
- Moderation actions must be validated on the backend.
- Review feedback must be handled safely.
- Moderation history should identify the user responsible for each decision.
- Resource status changes must not bypass the moderation workflow.

## 12. Frontend Integration

The Reviews module will support the frontend moderation interface.

The frontend may use these APIs to:

- Display pending resource submissions.
- Show resource details for inspection.
- Allow authorized reviewers to approve submissions.
- Allow reviewers to reject submissions with a reason.
- Allow reviewers to request changes with feedback.
- Display the outcome of moderation actions.

The final API contracts will be coordinated with the frontend developer before integration.

## 13. Testing

The module should be tested for:

- Retrieving pending submissions.
- Approving valid submissions.
- Rejecting submissions with appropriate reasons.
- Requesting changes with feedback.
- Preventing unauthorized moderation actions.
- Handling invalid resource identifiers.
- Preventing invalid status transitions.
- Recording moderation decisions correctly.

## 14. Development Notes

- Keep moderation business logic inside the service layer.
- Keep controllers focused on HTTP request and response handling.
- Define moderation routes in the routes file.
- Validate request data before processing moderation actions.
- Use Prisma ORM for database operations.
- Reuse shared authentication, authorization, and error-handling middleware.
- Coordinate resource status changes with the Resources module.
- Keep API contracts consistent with frontend requirements.

---

**The Reviews module is responsible for moderation decisions, while the Resources module remains responsible for managing resource records.**
