# Quizzes Module

## 1. Overview

The Quizzes module manages quizzes and quiz-related activities on EduMesh.

It allows students to test their understanding of academic topics through quizzes associated with subjects or learning materials.

The module handles quiz retrieval, question management, student attempts, answer submission, and score calculation.

Its purpose is to make learning more interactive while helping students evaluate their knowledge and identify areas that need improvement.

## 2. Responsibilities

The Quizzes module is responsible for:

- Retrieving available quizzes.
- Organizing quizzes around relevant subjects or topics.
- Managing quiz questions and answer options.
- Providing quiz questions to students.
- Recording student quiz attempts.
- Processing submitted answers.
- Calculating quiz scores.
- Retrieving quiz results and attempt history.
- Preventing invalid quiz submissions.
- Providing quiz information to the frontend.

## 3. Planned Folder Structure

The module will follow a feature-based structure.

```text
quizzes/
│
├── README.md
│
├── quizzes.routes.js
│
├── quizzes.controller.js
│
├── quizzes.service.js
│
└── quizzes.validation.js
```

### File responsibilities

| File | Responsibility |
|---|---|
| `quizzes.routes.js` | Defines quiz-related API routes. |
| `quizzes.controller.js` | Handles incoming requests and responses. |
| `quizzes.service.js` | Contains quiz business logic, attempt processing, and score calculations. |
| `quizzes.validation.js` | Validates quiz requests and submitted answers. |

These files will be created during implementation.

## 4. Quiz Structure

A quiz may contain the following information:

- Quiz title.
- Quiz description.
- Associated subject or topic.
- Collection of questions.
- Available answer options.
- Correct answers.
- Maximum score.
- Quiz availability or publication status.

### Question structure

The initial implementation may support multiple-choice questions.

A multiple-choice question contains:

- Question text.
- A set of answer options.
- One correct answer.
- Optional explanation of the correct answer.

Additional question types may be considered if they fit the project scope.

## 5. Quiz Workflow

The expected quiz workflow is:

1. A student opens the quiz section.
2. The student selects an available quiz.
3. The backend retrieves the quiz questions.
4. The student attempts the quiz.
5. The student submits their answers.
6. The backend validates the submission.
7. The backend evaluates the answers.
8. The score is calculated and the attempt is recorded.
9. The student can view the quiz result.

## 6. API Endpoints

The following endpoints are proposed for the Quizzes module. These are preliminary and will be finalized during API design and frontend integration.

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/quizzes` | Retrieves available quizzes. |
| `GET` | `/api/quizzes/:quizId` | Retrieves quiz details and questions. |
| `POST` | `/api/quizzes/:quizId/attempts` | Submits a quiz attempt. |
| `GET` | `/api/quizzes/:quizId/results` | Retrieves the current student's results for a quiz. |
| `GET` | `/api/quizzes/my-attempts` | Retrieves the current student's quiz attempt history. |

All student-specific endpoints must enforce authentication and appropriate authorization.

The exact endpoint structure may change based on the final database design and frontend requirements.

## 7. Answer Evaluation and Score Calculation

The backend will evaluate submitted answers against the correct answers stored in the database.

For the initial multiple-choice implementation:

- Each submitted answer will be checked against its corresponding correct answer.
- Correct answers will contribute to the student's score.
- Incorrect answers will not receive marks unless a different scoring system is introduced.
- The final score will be calculated after validating the complete submission.

### Example

Suppose a quiz contains 5 questions, with 1 mark assigned to each question.

| Question | Student Answer | Result |
|---|---|---|
| Question 1 | Correct | 1 |
| Question 2 | Incorrect | 0 |
| Question 3 | Correct | 1 |
| Question 4 | Correct | 1 |
| Question 5 | Incorrect | 0 |

Total score = 3 / 5

The frontend can display the score and other result information to the student.

The scoring rules will be finalized during implementation.

## 8. Database Relationships

The Quizzes module will interact with the database through Prisma ORM.

Potential relationships include:

- A quiz may belong to a subject or topic.
- A quiz contains multiple questions.
- A question may contain multiple answer options.
- A question has a correct answer or another representation of the correct response.
- A student can have multiple quiz attempts.
- Each quiz attempt belongs to one student and one quiz.
- An attempt may contain multiple submitted answers.

The exact model names, fields, relations, and constraints will be finalized while designing `schema.prisma`.

## 9. Validation

The module will validate incoming quiz requests and submissions.

Examples include:

- Ensuring that the requested quiz exists.
- Ensuring that the quiz is available to students.
- Ensuring that submitted question IDs belong to the selected quiz.
- Ensuring that submitted answer IDs belong to their corresponding questions.
- Preventing duplicate or malformed answer submissions.
- Ensuring that the student is authorized to access their attempt history.
- Validating attempt restrictions, if any are introduced.

Zod may be used for request validation, subject to confirmation during implementation.

## 10. Error Handling

The module should handle errors such as:

- Quiz not found.
- Quiz unavailable.
- Invalid question identifier.
- Invalid answer identifier.
- Incomplete or malformed submission.
- Unauthorized access to another student's results.
- Invalid attempt state.
- Unexpected database errors.

Errors will follow the shared backend error-handling conventions.

## 11. Integration With Other Modules

### Learning Hub Module

The Learning Hub may provide subject and topic information used to organize quizzes.

### Users Module

The Users module provides student account information.

The Quizzes module uses this information to associate quiz attempts with the correct student.

### Progress Module

Quiz results may contribute to a student's learning progress.

The Progress module can use recorded quiz attempts and scores to calculate learning-related statistics.

### Authentication Middleware

Authentication middleware protects student-specific quiz operations and identifies the currently authenticated student.

## 12. Security Considerations

- Quiz operations must enforce appropriate authentication and authorization.
- Correct answers must not be exposed before submission.
- Submitted answers must be evaluated on the backend.
- Students must only access their own private attempt information.
- The backend must validate question and answer identifiers.
- Scores must be calculated by the backend rather than trusted from frontend submissions.
- Invalid or manipulated submissions must be rejected.

## 13. Frontend Integration

The Quizzes module will support the frontend quiz interface.

The frontend may use these APIs to:

- Display available quizzes.
- Show quiz details and questions.
- Allow students to select answers.
- Submit quiz attempts.
- Display calculated scores.
- Display quiz results.
- Show previous quiz attempts.

The final API contracts and response formats will be coordinated with the frontend developer before integration.

## 14. Testing

The module should be tested for:

- Retrieving available quizzes.
- Retrieving quiz details.
- Submitting valid quiz answers.
- Calculating scores correctly.
- Rejecting invalid question and answer identifiers.
- Preventing exposure of correct answers before submission.
- Recording quiz attempts correctly.
- Retrieving a student's attempt history.
- Preventing access to another student's private results.
- Handling unavailable quizzes.

## 15. Development Notes

- Keep quiz business logic inside the service layer.
- Keep controllers focused on HTTP request and response handling.
- Define quiz routes in the routes file.
- Validate quiz submissions before processing them.
- Use Prisma ORM for database operations.
- Calculate scores on the backend.
- Keep correct answers protected from unauthorized access.
- Coordinate quiz results with the Progress module.
- Reuse shared authentication and error-handling middleware.
- Keep API contracts consistent with frontend requirements.

---

**The Quizzes module manages quiz creation or retrieval, attempts, answer evaluation, and results. The Progress module can use these results to track a student's learning activity.**
