# Ratings Module

## 1. Overview

The Ratings module manages the rating system for learning resources available on EduMesh.

Students can rate resources based on their usefulness, quality, and overall learning experience. These ratings help other students identify valuable learning materials and make better decisions when choosing resources.

The module is responsible for storing ratings, retrieving rating information, and calculating aggregate ratings for resources.

## 2. Responsibilities

The Ratings module is responsible for:

- Allowing authenticated students to rate learning resources.
- Storing ratings submitted by students.
- Retrieving ratings associated with a resource.
- Calculating average ratings for resources.
- Updating existing ratings when a student changes their rating.
- Preventing duplicate ratings from the same student for the same resource.
- Ensuring that ratings are associated with valid resources.
- Providing rating information to the frontend.

## 3. Planned Folder Structure

The module will follow a feature-based structure.

```text
ratings/
│
├── README.md
│
├── ratings.routes.js
│
├── ratings.controller.js
│
├── ratings.service.js
│
└── ratings.validation.js
```

### File responsibilities

| File | Responsibility |
|---|---|
| `ratings.routes.js` | Defines rating-related API routes. |
| `ratings.controller.js` | Handles incoming requests and responses. |
| `ratings.service.js` | Contains rating business logic and calculations. |
| `ratings.validation.js` | Validates rating requests and input data. |

These files will be created during implementation.

## 4. Rating System

The proposed rating system will use a numerical scale from 1 to 5.

| Rating | Meaning |
|---|---|
| 1 | Very Poor |
| 2 | Poor |
| 3 | Average |
| 4 | Good |
| 5 | Excellent |

Students can submit a rating for a resource based on their experience using it.

The final rating scale and whether additional written feedback is supported will be confirmed during implementation.

## 5. Rating Rules

The following rules are proposed:

- Only authenticated students can submit ratings.
- A rating must belong to an existing resource.
- A student can have only one active rating per resource.
- Students may update their existing rating.
- Rating values must remain within the accepted range.
- Ratings should only be accepted for resources eligible for student discovery.
- Invalid or duplicate submissions must be handled appropriately.

## 6. API Endpoints

The following endpoints are proposed for the Ratings module. They are preliminary and will be finalized during API design and frontend integration.

| Method | Endpoint | Purpose |
|---|---|---|
| `POST` | `/api/ratings/:resourceId` | Creates or updates a student's rating for a resource. |
| `GET` | `/api/ratings/:resourceId` | Retrieves rating information for a resource. |
| `GET` | `/api/ratings/:resourceId/my-rating` | Retrieves the current student's rating for a resource. |
| `DELETE` | `/api/ratings/:resourceId` | Removes the current student's rating, if deletion is supported. |

All endpoints must enforce appropriate authentication and authorization.

## 7. Rating Calculations

The module will calculate aggregate rating information for each resource.

### Average rating

The average rating is calculated by dividing the sum of all submitted ratings by the total number of ratings.

Formula:

Average Rating = Sum of All Ratings / Total Number of Ratings

### Example

Suppose a resource receives the following ratings:

| Student | Rating |
|---|---:|
| Student 1 | 5 |
| Student 2 | 4 |
| Student 3 | 3 |
| Student 4 | 5 |

Average Rating = (5 + 4 + 3 + 5) / 4

Average Rating = 4.25

The frontend can use this information to display an average rating and the total number of ratings.

## 8. Database Relationships

The Ratings module will interact with the database through Prisma ORM.

Potential relationships include:

- Each rating belongs to one student.
- Each rating belongs to one resource.
- A student may rate multiple resources.
- A resource may receive ratings from multiple students.
- A student should have at most one active rating for a particular resource.

A unique constraint on the combination of student ID and resource ID may be used to enforce the one-rating-per-student-per-resource rule.

The exact model names, field types, constraints, and relationships will be finalized while designing `schema.prisma`.

## 9. Validation

The module will validate incoming rating requests.

Examples include:

- Ensuring that the rating value is within the accepted range.
- Ensuring that the resource exists.
- Ensuring that the student is authenticated.
- Preventing invalid or duplicate rating records.
- Ensuring that users can only modify their own ratings.
- Validating resource eligibility before accepting a rating.

Zod may be used for request validation, subject to confirmation during implementation.

## 10. Error Handling

The module should handle errors such as:

- Resource not found.
- Rating not found.
- Invalid rating value.
- Unauthorized rating operation.
- Attempt to modify another student's rating.
- Resource not eligible for rating.
- Unexpected database errors.

Errors will follow the shared backend error-handling conventions.

## 11. Integration With Other Modules

### Resources Module

The Ratings module uses resource information to associate ratings with the correct learning resources.

It should only accept ratings for resources that are eligible for student discovery.

### Users Module

The Users module provides student account information.

The Ratings module uses this information to associate ratings with their contributors.

### Learning Hub Module

The Learning Hub can use aggregate rating information when displaying resources to students.

This may help students compare and discover useful learning materials.

### Authentication Middleware

Authentication middleware protects rating operations and identifies the currently authenticated student.

## 12. Security Considerations

- Only authenticated students may submit ratings.
- Students must not be able to modify another student's rating.
- Rating values must be validated on the backend.
- Users must not be able to submit ratings for nonexistent resources.
- Database constraints should help prevent duplicate ratings.
- Aggregate ratings must be calculated from valid rating records.

## 13. Frontend Integration

The Ratings module will support the frontend rating interface.

The frontend may use these APIs to:

- Display a resource's average rating.
- Display the total number of ratings.
- Allow students to submit ratings.
- Allow students to update their existing ratings.
- Display the current student's submitted rating.

The final API contracts will be coordinated with the frontend developer before integration.

## 14. Testing

The module should be tested for:

- Creating a valid rating.
- Updating an existing rating.
- Retrieving resource rating information.
- Retrieving the current student's rating.
- Calculating average ratings correctly.
- Rejecting ratings outside the accepted range.
- Preventing duplicate active ratings.
- Preventing unauthorized rating modifications.
- Handling nonexistent resources.

## 15. Development Notes

- Keep rating business logic inside the service layer.
- Keep controllers focused on HTTP request and response handling.
- Define rating routes in the routes file.
- Validate incoming rating data before processing.
- Use Prisma ORM for database operations.
- Use database constraints where appropriate.
- Calculate aggregate ratings consistently.
- Reuse shared authentication and error-handling middleware.
- Coordinate API contracts with the frontend developer.

---

**The Ratings module manages numerical ratings and aggregate rating information. Written reviews and resource moderation are handled separately by their respective modules.**
