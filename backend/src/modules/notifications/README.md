# Notifications Module

## 1. Overview

The Notifications module manages notifications sent to students on EduMesh.

It keeps students informed about relevant activities and updates occurring within the platform.

For example, when a student submits a learning resource, they may receive a notification when the resource is approved, rejected, or returned for changes.

The module provides functionality for creating, retrieving, and managing notifications associated with individual student accounts.

## 2. Responsibilities

The Notifications module is responsible for:

- Creating notifications for relevant platform events.
- Associating notifications with the appropriate student.
- Retrieving notifications for the authenticated student.
- Displaying unread and read notification information.
- Marking individual notifications as read.
- Marking all notifications as read.
- Tracking notification creation timestamps.
- Preventing students from accessing other students' notifications.
- Providing notification information to the frontend.

## 3. Planned Folder Structure

The module will follow a feature-based structure.

```text
notifications/
│
├── README.md
│
├── notifications.routes.js
│
├── notifications.controller.js
│
├── notifications.service.js
│
└── notifications.validation.js
```

### File responsibilities

| File | Responsibility |
|---|---|
| `notifications.routes.js` | Defines notification-related API routes. |
| `notifications.controller.js` | Handles incoming requests and responses. |
| `notifications.service.js` | Contains notification creation and management logic. |
| `notifications.validation.js` | Validates notification-related requests. |

These files will be created during implementation.

## 4. Notification Events

Notifications may be generated when important events occur within EduMesh.

Examples include:

| Event | Notification Purpose |
|---|---|
| Resource approved | Inform the contributor that their resource has been approved. |
| Resource rejected | Inform the contributor about the rejection and its reason. |
| Changes requested | Inform the contributor that the resource requires modifications. |
| Quiz activity | Notify students about relevant quiz-related updates, if supported. |
| Platform updates | Communicate important platform announcements, if supported. |

The final list of notification events will depend on the features implemented in the project.

## 5. Notification Structure

A notification may contain the following information:

- Notification ID.
- Recipient student ID.
- Notification title.
- Notification message.
- Notification type.
- Read/unread status.
- Creation timestamp.
- Optional reference to the related resource or platform activity.

The exact notification structure will be finalized during database design.

## 6. Notification Read Status

Each notification will have a read/unread state.

| Status | Description |
|---|---|
| `UNREAD` | The student has not read the notification. |
| `READ` | The student has read the notification. |

The frontend can use this information to visually distinguish unread notifications from previously viewed ones.

The implementation may represent this using a Boolean field such as `isRead`.

## 7. API Endpoints

The following endpoints are proposed for the Notifications module. They are preliminary and will be finalized during API design and frontend integration.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/notifications` | Retrieves notifications for the current student. |
| `GET` | `/api/notifications/unread-count` | Retrieves the number of unread notifications. |
| `PATCH` | `/api/notifications/:notificationId/read` | Marks a notification as read. |
| `PATCH` | `/api/notifications/read-all` | Marks all notifications as read. |
| `DELETE` | `/api/notifications/:notificationId` | Deletes a notification, if deletion is supported. |

All student-specific endpoints must enforce authentication and authorization.

## 8. Notification Creation Workflow

The expected notification creation workflow is:

1. An event occurs within an EduMesh feature.
2. The responsible module identifies whether a notification is required.
3. The Notifications module receives the relevant notification information.
4. The notification is associated with the intended student.
5. The notification is stored in the database.
6. The student can retrieve the notification through the frontend.

For example, when a resource is approved:

1. A reviewer approves a submitted resource.
2. The Reviews module processes the moderation decision.
3. The Notifications module creates a notification for the contributor.
4. The contributor can view the notification in their account.

## 9. Database Relationships

The Notifications module will interact with the database through Prisma ORM.

Potential relationships include:

- Each notification belongs to one recipient student.
- A student can have multiple notifications.
- A notification may reference a related resource or platform activity.
- Each notification stores its read/unread state and creation timestamp.

The exact model names, fields, relations, and constraints will be finalized while designing `schema.prisma`.

## 10. Validation

The module will validate incoming notification requests.

Examples include:

- Ensuring that the notification exists.
- Ensuring that the authenticated student owns the notification.
- Validating notification identifiers.
- Ensuring that notification updates use supported operations.
- Preventing unauthorized access to notification records.

Zod may be used for request validation, subject to confirmation during implementation.

## 11. Error Handling

The module should handle errors such as:

- Notification not found.
- Unauthorized notification access.
- Invalid notification identifier.
- Invalid notification update operation.
- Unexpected database errors.

Errors will follow the shared backend error-handling conventions.

## 12. Integration With Other Modules

### Reviews Module

The Reviews module may trigger notifications when a resource is approved, rejected, or returned for changes.

### Resources Module

Resource-related events may provide information used to generate notifications for contributors.

### Quizzes Module

Quiz-related events may generate notifications if such functionality is included in the final implementation.

### Users Module

The Users module provides student account information.

The Notifications module uses this information to associate notifications with the correct recipient.

### Authentication Middleware

Authentication middleware protects notification endpoints and identifies the currently authenticated student.

## 13. Frontend Integration

The Notifications module will support the frontend notification interface.

The frontend may use these APIs to:

- Display a list of notifications.
- Show unread notification indicators.
- Display the unread notification count.
- Mark individual notifications as read.
- Mark all notifications as read.
- Display notification details and timestamps.

The final API contracts and response formats will be coordinated with the frontend developer before integration.

## 14. Testing

The module should be tested for:

- Creating notifications for valid recipients.
- Retrieving notifications for the authenticated student.
- Retrieving unread notification counts.
- Marking individual notifications as read.
- Marking all notifications as read.
- Preventing access to another student's notifications.
- Handling nonexistent notification identifiers.
- Ensuring notification records are associated with the correct recipient.

## 15. Development Notes

- Keep notification business logic inside the service layer.
- Keep controllers focused on HTTP request and response handling.
- Define notification routes in the routes file.
- Validate incoming request parameters.
- Use Prisma ORM for database operations.
- Reuse shared authentication and error-handling middleware.
- Ensure that notifications are associated with the correct student.
- Keep notification creation coordinated with the modules that generate relevant events.
- Avoid exposing notifications belonging to other users.
- Coordinate API contracts with the frontend developer.

---

**The Notifications module manages in-app notifications and their read/unread status. Other feature modules trigger notifications when relevant events occur.**
