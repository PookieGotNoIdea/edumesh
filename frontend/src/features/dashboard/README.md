# Dashboard Feature

## 1. Overview

The Dashboard feature provides an overview of the user's EduMesh learning activity and platform information.

It supports separate dashboard experiences for students and moderators.

## 2. Student Dashboard

The student dashboard displays:

- Student profile information
- Learning progress overview
- Resource contribution statistics
- Review statistics
- Recent activities

Backend endpoint:

`GET /api/dashboard/student`

## 3. Moderator Dashboard

The moderator dashboard displays:

- Total student count
- Subject and topic statistics
- Resource moderation statistics
- Review moderation statistics
- Recent pending resources
- Recent pending reviews
- Recent platform activities

Backend endpoint:

`GET /api/dashboard/moderator`

## 4. Responsibilities

- Display dashboard information retrieved from the backend.
- Present meaningful loading, error and empty states.
- Display statistics and recent activities.
- Show dashboard content according to the authenticated user's role.

## 5. API Integration

Dashboard data must come from the backend API.

The frontend must not calculate or fabricate platform statistics.

Authentication and role authorization are enforced by the backend.