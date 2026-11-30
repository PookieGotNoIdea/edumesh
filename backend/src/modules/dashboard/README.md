# EduMesh Dashboard API — Frontend Handoff

## 1. Overview

The EduMesh Dashboard API provides separate dashboard data for students and moderators.

The backend calculates dashboard statistics directly from the PostgreSQL database using Prisma ORM. No separate dashboard database table is required.

**Base URL (Development):**
`http://localhost:5001`

All dashboard endpoints return JSON and require authentication.

Authentication is handled through the HTTP-only `edumesh_token` cookie.

For frontend API requests, always include:

```js
credentials: "include"
```

---

## 2. Student Dashboard

### Endpoint

`GET /api/dashboard/student`

**Access:** Authenticated users with the `STUDENT` role only.

### Response — 200 OK

```json
{
  "success": true,
  "data": {
    "profile": {
      "id": "user_id",
      "name": "Student Name",
      "email": "student@example.com"
    },
    "learningOverview": {
      "totalTopics": 20,
      "completedTopics": 8,
      "inProgressTopics": 4,
      "notStartedTopics": 8,
      "completionPercentage": 40
    },
    "resourceOverview": {
      "total": 5,
      "pending": 2,
      "approved": 2,
      "rejected": 1
    },
    "reviewOverview": {
      "total": 4,
      "pending": 1,
      "approved": 2,
      "rejected": 1
    },
    "recentActivities": [
      {
        "id": "activity_id",
        "actorId": "user_id",
        "type": "USER_REGISTERED",
        "message": "You created your EduMesh account",
        "metadata": {
          "userId": "user_id"
        },
        "createdAt": "2026-11-30T05:36:08.911Z"
      }
    ]
  }
}
```

### Field Descriptions

| Field | Description |
|---|---|
| `profile` | Logged-in student's basic profile |
| `learningOverview` | Overall learning progress |
| `totalTopics` | Total active learning topics |
| `completedTopics` | Topics marked as completed |
| `inProgressTopics` | Topics currently in progress |
| `notStartedTopics` | Topics not yet started |
| `completionPercentage` | Overall learning completion percentage |
| `resourceOverview` | Counts of resources submitted by this student |
| `reviewOverview` | Counts of reviews submitted by this student |
| `recentActivities` | Latest 5 activities performed by this student |

**Important:**
- Resource and review counts include all statuses: pending, approved and rejected.
- Learning progress is calculated using active subjects and active topics.
- The completion percentage is calculated by the backend.

---

## 3. Moderator Dashboard

### Endpoint

`GET /api/dashboard/moderator`

**Access:** Authenticated users with the `MODERATOR` role only.

### Response — 200 OK

```json
{
  "success": true,
  "data": {
    "platformOverview": {
      "totalStudents": 120,
      "totalSubjects": 8,
      "totalTopics": 65
    },
    "resourceOverview": {
      "total": 90,
      "pending": 12,
      "approved": 70,
      "rejected": 8
    },
    "reviewOverview": {
      "total": 60,
      "pending": 10,
      "approved": 42,
      "rejected": 8
    },
    "recentPendingResources": [
      {
        "id": "resource_id",
        "title": "Introduction to Programming",
        "description": "Programming fundamentals",
        "url": "https://example.com/resource",
        "type": "DOCUMENT",
        "createdAt": "2026-11-30T05:36:08.911Z",
        "submittedById": "student_id",
        "subjectId": "subject_id",
        "topicId": "topic_id"
      }
    ],
    "recentPendingReviews": [
      {
        "id": "review_id",
        "rating": 4,
        "comment": "Very useful resource",
        "createdAt": "2026-11-30T05:36:08.911Z",
        "userId": "student_id",
        "resourceId": "resource_id"
      }
    ],
    "recentActivities": [
      {
        "id": "activity_id",
        "actorId": "user_id",
        "type": "RESOURCE_SUBMITTED",
        "message": "You submitted a learning resource",
        "metadata": {
          "resourceId": "resource_id"
        },
        "createdAt": "2026-11-30T05:36:08.911Z",
        "actor": {
          "id": "user_id",
          "name": "Student Name",
          "role": "STUDENT"
        }
      }
    ]
  }
}
```

### Field Descriptions

| Field | Description |
|---|---|
| `platformOverview` | Platform-wide student, subject and topic counts |
| `totalStudents` | Number of users with the STUDENT role |
| `totalSubjects` | Number of active subjects |
| `totalTopics` | Number of active topics |
| `resourceOverview` | Platform-wide resource status counts |
| `reviewOverview` | Platform-wide review status counts |
| `recentPendingResources` | Latest 5 pending resource submissions |
| `recentPendingReviews` | Latest 5 pending reviews |
| `recentActivities` | Latest 10 platform activities, including actor details |

**Important:**
- Resource and review counts include all records across the platform, regardless of status.
- Only active subjects and active topics are counted in the platform overview.
- Pending resources and reviews are sorted newest first.
- Recent activities include actor information when the associated user exists.

---

## 4. Authentication and Authorization

Both dashboard endpoints use the existing EduMesh authentication middleware and role-based authorization middleware.

| Situation | HTTP Status |
|---|---:|
| Successful request | 200 OK |
| Missing or invalid authentication | 401 Unauthorized |
| Student accessing moderator dashboard | 403 Forbidden |
| Moderator accessing student dashboard | 403 Forbidden |
| Unexpected server error | 500 Internal Server Error |

### Example Error Response

```json
{
  "success": false,
  "message": "You do not have permission to access this resource"
}
```

### Frontend Fetch Example — Student Dashboard

```js
const response = await fetch(
  "http://localhost:5001/api/dashboard/student",
  {
    method: "GET",
    credentials: "include"
  }
);

const result = await response.json();

if (result.success) {
  console.log(result.data);
}
```

### Frontend Fetch Example — Moderator Dashboard

```js
const response = await fetch(
  "http://localhost:5001/api/dashboard/moderator",
  {
    method: "GET",
    credentials: "include"
  }
);

const result = await response.json();

if (result.success) {
  console.log(result.data);
}
```

Use the appropriate endpoint according to the logged-in user's role.

---

## 5. Empty States and Frontend Handling

The frontend must handle empty dashboard data properly.

- Counts return `0` when there are no matching records.
- Dashboard arrays return `[]` when there are no matching records.
- Learning completion percentage returns `0` when there are no active topics.
- Pending resource arrays may be empty.
- Pending review arrays may be empty.
- Recent activity arrays may be empty.
- Activities may contain `actorId: null` and `actor: null` if the associated user account was deleted.

The frontend should display suitable empty-state messages instead of assuming that dashboard sections always contain data.

---

## 6. Sorting and Limits

| Dashboard Section | Limit | Ordering |
|---|---:|---|
| Student recent activities | 5 | Newest first |
| Moderator pending resources | 5 | Newest first |
| Moderator pending reviews | 5 | Newest first |
| Moderator recent activities | 10 | Newest first |

Where timestamps are equal, records are ordered by ID descending to ensure deterministic ordering.

Dashboard endpoints currently do not accept pagination or filter query parameters.

---

## 7. Important Frontend Notes

1. Dashboard endpoints are read-only.
2. Do not attempt to create or update dashboard records.
3. Resource and review moderation must use their respective existing APIs.
4. Activity feeds are read-only.
5. Dashboard statistics are computed by the backend from existing database records.
6. Do not hardcode dashboard counts or sample response values.
7. The example values in this document are illustrative, not live database values.
8. Use `credentials: "include"` for authenticated frontend requests.
9. Handle loading states, API errors and empty states appropriately.
10. Keep student and moderator dashboard interfaces separate according to the authenticated user's role.

---

**Document:** EduMesh Dashboard API Frontend Handoff
**Backend:** Node.js, Express.js, Prisma ORM and PostgreSQL
**API Format:** REST / JSON
**Authentication:** HTTP-only JWT cookie
**Authorization:** Role-based access control (STUDENT / MODERATOR)