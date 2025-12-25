# Authentication Capability

## Overview
使用者認證與授權系統，提供註冊、登入、登出功能，使用 JWT Token 進行身份驗證。

---

## Requirements

### Requirement: User Registration
The system SHALL allow users to register with email and password.

#### Scenario: Successful registration
- **WHEN** a user submits valid email, password (min 8 chars), and name
- **THEN** the system creates a new user account
- **AND** returns user profile with JWT token
- **AND** sets user role as MEMBER by default

#### Scenario: Registration with existing email
- **WHEN** a user submits an email that already exists
- **THEN** the system returns 409 Conflict error
- **AND** displays "Email already exists" message

#### Scenario: Registration with invalid data
- **WHEN** a user submits invalid email format or password less than 8 characters
- **THEN** the system returns 400 Bad Request error
- **AND** displays validation error details

---

### Requirement: User Login
The system SHALL authenticate users with email and password.

#### Scenario: Successful login
- **WHEN** a user submits valid email and correct password
- **THEN** the system returns user profile with JWT token
- **AND** the token is valid for authenticated requests

#### Scenario: Login with wrong password
- **WHEN** a user submits valid email but incorrect password
- **THEN** the system returns 401 Unauthorized error

#### Scenario: Login with non-existent email
- **WHEN** a user submits an email that does not exist
- **THEN** the system returns 401 Unauthorized error

---

### Requirement: User Logout
The system SHALL allow authenticated users to logout.

#### Scenario: Successful logout
- **WHEN** an authenticated user requests logout
- **THEN** the system invalidates the current session
- **AND** returns success response

---

### Requirement: JWT Token Authentication
The system SHALL use JWT Bearer token for API authentication.

#### Scenario: Valid token access
- **WHEN** a request includes valid JWT token in Authorization header
- **THEN** the system processes the request with user context

#### Scenario: Missing token
- **WHEN** a request to protected endpoint has no Authorization header
- **THEN** the system returns 401 Unauthorized error

#### Scenario: Invalid or expired token
- **WHEN** a request includes invalid or expired JWT token
- **THEN** the system returns 401 Unauthorized error

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login user |
| POST | /api/auth/logout | Logout user |

## Data Model

### User
| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| email | string | Unique email address |
| name | string | Display name |
| passwordHash | string | Hashed password |
| role | enum | MEMBER or ADMIN |
| avatarUrl | string? | Profile image URL |
| createdAt | datetime | Account creation time |
| updatedAt | datetime | Last update time |
