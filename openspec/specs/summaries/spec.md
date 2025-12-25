# Summary Capability

## Overview
AI 會議摘要系統，提供自動生成會議摘要功能，包含重點內容、決策事項、討論主題，並支援人工編輯。

---

## Requirements

### Requirement: Generate AI Summary
The system SHALL generate meeting summary using AI from transcript content.

#### Scenario: Generate summary successfully
- **WHEN** a user triggers summary generation for a meeting with transcript
- **THEN** the system returns 202 Accepted (async processing)
- **AND** sets meeting status to PROCESSING
- **AND** AI generates summary including:
  - Main content (重點摘要)
  - Decisions (決策事項 list)
  - Topics (討論主題 list)
- **AND** sets meeting status to COMPLETED when done

#### Scenario: Meeting has no transcript
- **WHEN** a user triggers summary for meeting without transcript
- **THEN** the system returns 400 Bad Request error
- **AND** displays "Meeting has no transcript to summarize"

#### Scenario: AI processing fails
- **WHEN** AI processing encounters an error
- **THEN** the system sets meeting status to FAILED
- **AND** allows manual summary input as fallback

#### Scenario: Regenerate existing summary
- **WHEN** a user triggers summary for meeting that already has summary
- **THEN** the system regenerates and replaces existing summary
- **AND** updates summary's updatedAt timestamp

---

### Requirement: Get Meeting Summary
The system SHALL return the meeting summary.

#### Scenario: Get existing summary
- **WHEN** a user requests summary for a meeting
- **THEN** the system returns summary with:
  - id
  - meetingId
  - content (主要摘要內容)
  - decisions (決策事項陣列)
  - topics (討論主題陣列)
  - createdAt
  - updatedAt

#### Scenario: Summary not yet generated
- **WHEN** a user requests summary for meeting without summary
- **THEN** the system returns 404 Not Found error

---

### Requirement: Edit Summary Manually
The system SHALL allow manual editing of generated summaries.

#### Scenario: Edit summary content
- **WHEN** a user updates summary content
- **THEN** the system saves the new content
- **AND** updates summary's updatedAt timestamp

#### Scenario: Edit decisions list
- **WHEN** a user updates decisions array
- **THEN** the system replaces the decisions list

#### Scenario: Edit topics list
- **WHEN** a user updates topics array
- **THEN** the system replaces the topics list

#### Scenario: Partial update
- **WHEN** a user submits partial update (only content)
- **THEN** the system updates only content
- **AND** preserves decisions and topics

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/meetings/{meetingId}/summary | Generate AI summary |
| GET | /api/meetings/{meetingId}/summary | Get summary |
| PATCH | /api/meetings/{meetingId}/summary | Edit summary |

## Data Model

### Summary
| Field | Type | Description |
|-------|------|-------------|
| id | UUID | Primary key |
| meetingId | UUID | Foreign key to Meeting |
| content | text | Main summary content |
| decisions | string[]? | List of key decisions |
| topics | string[]? | List of discussed topics |
| createdAt | datetime | Creation time |
| updatedAt | datetime | Last update time |

## AI Behavior Guidelines

### Summary Generation Prompt Guidelines
- 聚焦於：決策、重點、結論
- 使用清晰簡潔的語言
- 保持客觀，不添加主觀評論
- 按重要性排序內容
- 決策事項格式化為可執行的描述
- 討論主題保持高層次概括
