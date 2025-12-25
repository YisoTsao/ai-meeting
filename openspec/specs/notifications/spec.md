# Notification Capability

## Overview
通知系統，提供任務到期提醒、狀態變更通知、新任務指派通知等功能，支援標記已讀。

---

## Requirements

### Requirement: List User Notifications
The system SHALL provide paginated notification list for authenticated user.

#### Scenario: List all notifications
- **WHEN** a user requests notification list
- **THEN** the system returns paginated notifications
- **AND** includes unreadCount in response
- **AND** orders by createdAt descending (newest first)

#### Scenario: Filter unread only
- **WHEN** a user requests with unreadOnly=true
- **THEN** the system returns only unread notifications

#### Scenario: Pagination
- **WHEN** a user requests with page and limit
- **THEN** the system returns appropriate page

---

### Requirement: Mark Notification as Read
The system SHALL allow marking individual notification as read.

#### Scenario: Mark existing notification as read
- **WHEN** a user marks a notification as read
- **THEN** the system sets isRead=true
- **AND** returns updated notification

#### Scenario: Mark already read notification
- **WHEN** a user marks already-read notification
- **THEN** the system returns the notification (no change)

#### Scenario: Mark non-existent notification
- **WHEN** a user marks non-existent notification
- **THEN** the system returns 404 Not Found error

---

### Requirement: Mark All Notifications as Read
The system SHALL allow marking all notifications as read in bulk.

#### Scenario: Mark all as read
- **WHEN** a user requests mark-all-read
- **THEN** the system sets isRead=true for all user's notifications
- **AND** returns success response

#### Scenario: No unread notifications
- **WHEN** a user has no unread notifications
- **THEN** the system returns success (no-op)

---

### Requirement: Task Assigned Notification
The system SHALL create notification when task is assigned to a user.

#### Scenario: Notify on task assignment
- **WHEN** a task's assigneeId is set to a user
- **THEN** the system creates TASK_ASSIGNED notification for that user
- **AND** notification includes task title in message
- **AND** sets referenceId=taskId, referenceType=TASK

#### Scenario: Reassignment notification
- **WHEN** a task is reassigned to a different user
- **THEN** the system creates notification for new assignee
- **AND** optionally notifies previous assignee (future enhancement)

---

### Requirement: Task Due Soon Notification
The system SHALL create notification when task is approaching due date.

#### Scenario: Due in 24 hours
- **WHEN** a task's dueDate is within 24 hours
- **THEN** the system creates TASK_DUE_SOON notification for assignee
- **AND** notification includes due date in message

#### Scenario: No assignee
- **WHEN** a task has no assignee
- **THEN** the system creates notification for meeting creator

---

### Requirement: Task Status Changed Notification
The system SHALL create notification when task status changes.

#### Scenario: Status change notification
- **WHEN** a task status changes (e.g., TODO → IN_PROGRESS)
- **THEN** the system creates TASK_STATUS_CHANGED notification
- **AND** sends to task assignee and meeting creator

---

### Requirement: Meeting Summary Ready Notification
The system SHALL create notification when AI summary is generated.

#### Scenario: Summary ready notification
- **WHEN** AI summary generation completes
- **THEN** the system creates MEETING_SUMMARY_READY notification
- **AND** sends to meeting creator
- **AND** sets referenceId=meetingId, referenceType=MEETING

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /api/notifications | List user notifications |
| PATCH | /api/notifications/{notificationId}/read | Mark as read |
| POST | /api/notifications/read-all | Mark all as read |

## Data Model

### Notification
| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| userId | UUID | Target user ID |
| type | enum | Notification type |
| title | string | Notification title |
| message | text | Notification message |
| referenceId | UUID? | Related entity ID |
| referenceType | enum? | TASK or MEETING |
| isRead | boolean | Read status |
| createdAt | datetime | Creation time |

### Notification Types
| Type | Description | Reference |
|------|-------------|-----------|
| TASK_ASSIGNED | 新任務指派 | Task |
| TASK_DUE_SOON | 任務即將到期 | Task |
| TASK_STATUS_CHANGED | 任務狀態變更 | Task |
| MEETING_SUMMARY_READY | 會議摘要完成 | Meeting |

## Notification Templates

### TASK_ASSIGNED
- **Title**: 新任務指派
- **Message**: 您被指派了新任務：「{taskTitle}」

### TASK_DUE_SOON
- **Title**: 任務即將到期
- **Message**: 任務「{taskTitle}」將於 {dueDate} 到期

### TASK_STATUS_CHANGED
- **Title**: 任務狀態更新
- **Message**: 任務「{taskTitle}」狀態已更新為「{newStatus}」

### MEETING_SUMMARY_READY
- **Title**: 會議摘要已準備好
- **Message**: 會議「{meetingTitle}」的 AI 摘要已生成完成
