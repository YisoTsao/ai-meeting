# Meeting Management Capability

## Overview
會議管理系統，提供會議的建立、查詢、更新、刪除功能，以及會議檔案上傳（音訊/文字）。

---

## Requirements

### Requirement: Create Meeting
The system SHALL allow authenticated users to create meetings.

#### Scenario: Create meeting with title only
- **WHEN** a user submits a meeting with title
- **THEN** the system creates a new meeting
- **AND** sets status to PENDING
- **AND** associates meeting with the creator (createdById)
- **AND** returns the created meeting

#### Scenario: Create meeting with title and description
- **WHEN** a user submits a meeting with title and description
- **THEN** the system creates the meeting with both fields

#### Scenario: Create meeting without title
- **WHEN** a user submits without title
- **THEN** the system returns 400 Bad Request error

---

### Requirement: List Meetings
The system SHALL provide a paginated list of meetings.

#### Scenario: List all meetings
- **WHEN** a user requests meeting list
- **THEN** the system returns paginated meeting list
- **AND** includes pagination metadata

#### Scenario: Filter by status
- **WHEN** a user requests meetings with status=COMPLETED
- **THEN** the system returns only completed meetings

#### Scenario: Custom pagination
- **WHEN** a user requests with page=2 and limit=10
- **THEN** the system returns appropriate page

---

### Requirement: Get Meeting Detail
The system SHALL return detailed meeting information including related data.

#### Scenario: Get existing meeting
- **WHEN** a user requests meeting by valid ID
- **THEN** the system returns meeting with:
  - Basic info (id, title, description, status)
  - Transcript content (if available)
  - File URL (if uploaded)
  - Summary (if generated)
  - Task count
  - Creator info

#### Scenario: Get non-existent meeting
- **WHEN** a user requests meeting by invalid ID
- **THEN** the system returns 404 Not Found error

---

### Requirement: Update Meeting
The system SHALL allow updating meeting information.

#### Scenario: Update title
- **WHEN** a user updates meeting title
- **THEN** the system saves new title
- **AND** returns updated meeting

#### Scenario: Update description
- **WHEN** a user updates meeting description
- **THEN** the system saves new description

#### Scenario: Manual transcript input
- **WHEN** a user inputs transcript directly without file upload
- **THEN** the system saves the transcript
- **AND** sets status to COMPLETED

#### Scenario: Update non-existent meeting
- **WHEN** a user updates non-existent meeting
- **THEN** the system returns 404 Not Found error

---

### Requirement: Delete Meeting
The system SHALL allow deleting meetings.

#### Scenario: Delete existing meeting
- **WHEN** a user deletes a meeting
- **THEN** the system removes the meeting
- **AND** removes associated summary
- **AND** removes associated tasks
- **AND** returns 204 No Content

#### Scenario: Delete non-existent meeting
- **WHEN** a user deletes non-existent meeting
- **THEN** the system returns 404 Not Found error

---

### Requirement: Upload Meeting File
The system SHALL allow uploading audio or text files for meetings.

#### Scenario: Upload audio file successfully
- **WHEN** a user uploads mp3/wav/m4a file (under 100MB)
- **THEN** the system stores the file
- **AND** updates meeting fileUrl and fileType=AUDIO
- **AND** sets status to PROCESSING
- **AND** triggers transcript extraction (async)

#### Scenario: Upload text file successfully
- **WHEN** a user uploads txt/doc/pdf file
- **THEN** the system stores the file
- **AND** extracts text content as transcript
- **AND** updates meeting fileUrl and fileType=TEXT
- **AND** sets status to COMPLETED

#### Scenario: File too large
- **WHEN** a user uploads file larger than 100MB
- **THEN** the system returns 413 Payload Too Large error

#### Scenario: Invalid file type
- **WHEN** a user uploads unsupported file type
- **THEN** the system returns 400 Bad Request error

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/meetings | Create meeting |
| GET | /api/meetings | List meetings (paginated) |
| GET | /api/meetings/{meetingId} | Get meeting detail |
| PATCH | /api/meetings/{meetingId} | Update meeting |
| DELETE | /api/meetings/{meetingId} | Delete meeting |
| POST | /api/meetings/{meetingId}/upload | Upload file |

## Data Model

### Meeting
| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| title | string | Meeting title |
| description | string? | Optional description |
| transcript | text? | Extracted or manual transcript |
| fileUrl | string? | Uploaded file path |
| fileType | enum? | AUDIO or TEXT |
| status | enum | PENDING, PROCESSING, COMPLETED, FAILED |
| createdById | UUID | Creator user ID |
| createdAt | datetime | Creation time |
| updatedAt | datetime | Last update time |

### Meeting Status Flow
```
PENDING → PROCESSING → COMPLETED
                    ↘ FAILED
```
- PENDING: Meeting created, no file uploaded
- PROCESSING: File uploaded, AI processing
- COMPLETED: Ready for summary/task extraction
- FAILED: Processing error occurred
