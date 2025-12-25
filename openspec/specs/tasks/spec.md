# Task Management Capability

## Overview
任務管理系統，提供 AI 自動抽取任務功能，以及手動建立、更新、刪除任務，支援任務狀態流轉與篩選查詢。

---

## Requirements

### Requirement: Extract AI Tasks
The system SHALL extract action items from meeting transcript using AI.

#### Scenario: Extract tasks successfully
- **WHEN** a user triggers task extraction for meeting with transcript
- **THEN** the system returns 202 Accepted (async processing)
- **AND** AI extracts tasks including:
  - Task title (任務描述)
  - Assignee ID (若可辨識負責人)
  - Due date (若有提及截止時間)
- **AND** creates tasks with default priority=MEDIUM, status=TODO

#### Scenario: Meeting has no transcript
- **WHEN** a user triggers extraction for meeting without transcript
- **THEN** the system returns 400 Bad Request error

#### Scenario: Re-extract tasks
- **WHEN** a user triggers extraction for meeting that already has tasks
- **THEN** the system appends new extracted tasks
- **AND** preserves existing manually created tasks

---

### Requirement: Create Task Manually
The system SHALL allow manual task creation.

#### Scenario: Create task with required fields
- **WHEN** a user creates task with meetingId and title
- **THEN** the system creates task with:
  - Default status=TODO
  - Default priority=MEDIUM
  - Null assigneeId, dueDate, description

#### Scenario: Create task with all fields
- **WHEN** a user creates task with all optional fields
- **THEN** the system creates task with provided values

#### Scenario: Create task with invalid meetingId
- **WHEN** a user creates task for non-existent meeting
- **THEN** the system returns 400 Bad Request error

---

### Requirement: List Tasks by Meeting
The system SHALL return tasks associated with a specific meeting.

#### Scenario: List meeting tasks
- **WHEN** a user requests tasks for a meeting
- **THEN** the system returns array of tasks for that meeting

#### Scenario: Empty task list
- **WHEN** a meeting has no tasks
- **THEN** the system returns empty array

---

### Requirement: List All Tasks (Global View)
The system SHALL provide paginated global task list with filters.

#### Scenario: List all tasks
- **WHEN** a user requests global task list
- **THEN** the system returns paginated task list

#### Scenario: Filter by status
- **WHEN** a user filters by status=IN_PROGRESS
- **THEN** the system returns only in-progress tasks

#### Scenario: Filter by assignee
- **WHEN** a user filters by assigneeId
- **THEN** the system returns tasks assigned to that user

#### Scenario: Filter by priority
- **WHEN** a user filters by priority=HIGH
- **THEN** the system returns only high-priority tasks

#### Scenario: Filter by due date
- **WHEN** a user filters by dueBefore
- **THEN** the system returns tasks due before that date

#### Scenario: Multiple filters
- **WHEN** a user applies multiple filters
- **THEN** the system returns tasks matching ALL criteria

---

### Requirement: Get Task Detail
The system SHALL return detailed task information.

#### Scenario: Get existing task
- **WHEN** a user requests task by valid ID
- **THEN** the system returns task with:
  - All task fields
  - Assignee user info (if assigned)
  - Meeting info (id, title)

#### Scenario: Get non-existent task
- **WHEN** a user requests task by invalid ID
- **THEN** the system returns 404 Not Found error

---

### Requirement: Update Task
The system SHALL allow updating task information.

#### Scenario: Update task status
- **WHEN** a user updates status from TODO to IN_PROGRESS
- **THEN** the system saves new status
- **AND** updates task's updatedAt timestamp

#### Scenario: Status flow: TODO → IN_PROGRESS → DONE
- **WHEN** a user changes status following the flow
- **THEN** the system allows the transition

#### Scenario: Assign task to user
- **WHEN** a user sets assigneeId
- **THEN** the system assigns the task
- **AND** triggers TASK_ASSIGNED notification

#### Scenario: Unassign task
- **WHEN** a user sets assigneeId to null
- **THEN** the system removes the assignment

#### Scenario: Update due date
- **WHEN** a user sets or updates dueDate
- **THEN** the system saves the due date
- **AND** schedules due reminder notification

#### Scenario: Update priority
- **WHEN** a user changes priority
- **THEN** the system saves new priority

#### Scenario: Partial update
- **WHEN** a user submits partial update
- **THEN** the system updates only provided fields

---

### Requirement: Delete Task
The system SHALL allow deleting tasks.

#### Scenario: Delete existing task
- **WHEN** a user deletes a task
- **THEN** the system removes the task
- **AND** returns 204 No Content

#### Scenario: Delete non-existent task
- **WHEN** a user deletes non-existent task
- **THEN** the system returns 404 Not Found error

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/meetings/{meetingId}/tasks/extract | AI extract tasks |
| GET | /api/meetings/{meetingId}/tasks | List meeting tasks |
| GET | /api/tasks | List all tasks (paginated, filterable) |
| POST | /api/tasks | Create task manually |
| GET | /api/tasks/{taskId} | Get task detail |
| PATCH | /api/tasks/{taskId} | Update task |
| DELETE | /api/tasks/{taskId} | Delete task |

## Data Model

### Task
| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| meetingId | UUID | Foreign key to Meeting |
| title | string | Task title/description |
| description | text? | Detailed description |
| assigneeId | UUID? | Assigned user ID |
| dueDate | datetime? | Due date |
| priority | enum | HIGH, MEDIUM, LOW |
| status | enum | TODO, IN_PROGRESS, DONE |
| createdAt | datetime | Creation time |
| updatedAt | datetime | Last update time |

### Task Status Flow
```
TODO → IN_PROGRESS → DONE
```

### Task Priority
- **HIGH**: 緊急重要任務
- **MEDIUM**: 一般優先級 (default)
- **LOW**: 低優先級

## AI Behavior Guidelines

### Task Extraction Prompt Guidelines
- 僅抽取明確可執行事項
- 不臆測負責人（除非明確提及）
- 不產生不存在的 deadline
- 任務描述保持具體可衡量
- 排除模糊或討論性質的內容
