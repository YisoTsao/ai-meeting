# User Management Capability

## Overview
使用者資料管理系統，提供個人資料查詢、更新功能，以及團隊成員列表查詢。

---

## Requirements

### Requirement: Get Current User Profile
The system SHALL allow authenticated users to retrieve their own profile.

#### Scenario: Successful profile retrieval
- **WHEN** an authenticated user requests their profile
- **THEN** the system returns user data including id, email, name, role, avatarUrl, createdAt

#### Scenario: Unauthenticated access
- **WHEN** an unauthenticated request is made
- **THEN** the system returns 401 Unauthorized error

---

### Requirement: Update User Profile
The system SHALL allow authenticated users to update their profile information.

#### Scenario: Update name successfully
- **WHEN** an authenticated user updates their name
- **THEN** the system saves the new name
- **AND** returns updated user profile

#### Scenario: Update avatar URL
- **WHEN** an authenticated user updates their avatar URL
- **THEN** the system saves the new avatar URL
- **AND** returns updated user profile

#### Scenario: Partial update
- **WHEN** an authenticated user submits partial update (only name or only avatarUrl)
- **THEN** the system updates only the provided fields
- **AND** preserves other fields unchanged

---

### Requirement: List Users
The system SHALL provide a paginated list of users for assignee selection.

#### Scenario: List all users with pagination
- **WHEN** an authenticated user requests user list
- **THEN** the system returns paginated user list
- **AND** includes pagination metadata (page, limit, total, totalPages)

#### Scenario: Custom page and limit
- **WHEN** a user requests with page=2 and limit=10
- **THEN** the system returns the second page with up to 10 users

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/users/me | Get current user profile |
| PATCH | /api/users/me | Update current user profile |
| GET | /api/users | List all users (paginated) |

## Data Model

Shared with Auth capability - see [auth/spec.md](../auth/spec.md)
