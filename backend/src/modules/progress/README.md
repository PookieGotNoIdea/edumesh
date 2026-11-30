# Progress Module

## 1. Overview

The Progress module manages student learning progress on EduMesh.

It collects and organizes learning-related activity information to help students understand their learning journey, monitor their achievements, and identify areas that may need improvement.

The module may use information from quizzes, learning activities, and other relevant platform interactions to provide progress summaries.

Its purpose is to give students a clearer picture of their learning activity and performance over time.

## 2. Responsibilities

The Progress module is responsible for:

- Tracking relevant student learning activities.
- Retrieving student progress information.
- Maintaining learning activity records where required.
- Calculating progress-related statistics.
- Tracking quiz performance and completed attempts.
- Providing progress summaries to students.
- Supporting progress dashboards on the frontend.
- Ensuring students can only access their own private progress information.

## 3. Planned Folder Structure

The module will follow a feature-based structure.

```text
progress/
│
├── README.md
│
├── progress.routes.js
│
├── progress.controller.js
│
├── progress.service.js
│
└── progress.validation.js
```

### File responsibilities

| File | Responsibility |
|---|---|
| `progress.routes.js` | Defines progress-related API routes. |
| `progress.controller.js` | Handles incoming requests and responses. |
| `progress.service.js` | Contains progress calculations and business logic. |
| `progress.validation.js` | Validates progress-related requests and input data. |

These files will be created during implementation.

## 4. Progress Tracking

The module may track different types of learning activity.

Examples include:

- Quiz attempts.
- Quiz scores.
- Completed learning activities.
- Resource-related learning interactions, if supported.
- Learning activity over time.

The exact activities included in progress tracking will be finalized based on the implemented features and database design.

## 5. Progress Statistics

The module may calculate statistics such as:

| Statistic | Description |
|---|---|
| Total quiz attempts | Number of quiz attempts made by a student. |
| Completed quizzes | Number of quizzes completed by a student. |
| Average quiz score | Average score across recorded quiz attempts. |
| Learning activity | Summary of recorded learning interactions. |
| Performance history | Changes in quiz performance over time. |

These statistics can help students understand their learning habits and performance.

## 6. API Endpoints

The following endpoints are proposed for the Progress module. They are preliminary and will be finalized during API design and frontend integration.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/progress/me` | Retrieves the current student's overall progress. |
| `GET` | `/api/progress/me/summary` | Retrieves a summary of learning statistics. |
| `GET` | `/api/progress/me/quizzes` | Retrieves quiz-related progress information. |
| `GET` | `/api/progress/me/history` | Retrieves the student's learning activity history. |

All student-specific endpoints must enforce authentication and authorization.

## 7. Progress Calculation

Progress statistics will be calculated using relevant records stored in the database.

### Average quiz score

The average quiz score can be calculated using the scores from recorded quiz attempts.

Formula:

Average Quiz Score = Sum of Quiz Scores / Number of Quiz Attempts

### Example

Suppose a student completes three quizzes:

| Quiz | Score |
|---|---:|
| Quiz 1 | 8/10 |
| Quiz 2 | 7/10 |
| Quiz 3 | 9/10 |

Average percentage score:

(80 + 70 + 90) / 3 = 80%

The module can provide this information to the frontend for display.

The exact calculation rules will depend on the final quiz scoring model.

## 8. Database Relationships

The Progress module will interact with the database through Prisma ORM.

Potential relationships include:

- Progress information is associated with a student.
- Quiz attempts are associated with students and quizzes.
- Learning activity records may be associated with students and relevant platform activities.
- Progress summaries may be calculated from existing records rather than stored separately.

The implementation will determine whether progress requires dedicated database models or can be derived from existing records.

The exact model names, fields, relations, and constraints will be finalized while designing `schema.prisma`.

## 9. Validation

The module will validate incoming progress requests.

Examples include:

- Ensuring that the student is authenticated.
- Ensuring that progress requests refer to valid records.
- Preventing access to another student's private progress information.
- Validating date ranges or filters if progress history supports them.
- Ensuring that calculations use valid recorded activity.

Zod may be used for request validation, subject to confirmation during implementation.

## 10. Error Handling

The module should handle errors such as:

- Progress information not found.
- Invalid query parameters.
- Invalid date filters.
- Unauthorized access to another student's progress.
- Unexpected database errors.

Errors will follow the shared backend error-handling conventions.

## 11. Integration With Other Modules

### Quizzes Module

The Quizzes module records quiz attempts and calculated scores.

The Progress module can use this information to track quiz completion and student performance.

### Learning Hub Module

The Learning Hub provides the academic subjects and topics around which learning activities may be organized.

Progress information may be grouped by relevant subjects or topics if supported by the final design.

### Users Module

The Users module provides student account information.

The Progress module uses student identity to retrieve the correct learning records.

### Authentication Middleware

Authentication middleware protects progress endpoints and identifies the currently authenticated student.

## 12. Security Considerations

- Students must only access their own progress information.
- Progress calculations must use trusted backend records.
- Frontend-submitted scores must never be treated as authoritative.
- Progress endpoints must enforce authentication.
- Database queries must be scoped to the authenticated student.
- Progress information must not expose private information belonging to other students.

## 13. Frontend Integration

The Progress module will support the frontend progress dashboard.

The frontend may use these APIs to:

- Display overall learning statistics.
- Show quiz performance.
- Display completed quiz counts.
- Show learning activity history.
- Display performance trends.
- Present subject-wise progress if supported.

The final API contracts and response formats will be coordinated with the frontend developer before integration.

## 14. Testing

The module should be tested for:

- Retrieving student progress.
- Calculating average quiz scores correctly.
- Retrieving quiz-related progress.
- Retrieving learning activity history.
- Handling students with no recorded activity.
- Validating progress filters.
- Preventing access to another student's progress.
- Handling invalid requests and database errors.

## 15. Development Notes

- Keep progress business logic inside the service layer.
- Keep controllers focused on HTTP request and response handling.
- Define progress routes in the routes file.
- Validate incoming request parameters.
- Use Prisma ORM for database operations.
- Prefer deriving statistics from reliable existing records where practical.
- Avoid unnecessary duplication of quiz and learning activity data.
- Reuse shared authentication and error-handling middleware.
- Coordinate progress calculations with the Quizzes module.
- Keep API contracts consistent with frontend requirements.

---

**The Progress module provides students with a consolidated view of their learning activity and performance using data from other EduMesh modules.**
