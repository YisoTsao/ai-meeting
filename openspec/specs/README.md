# AI 智能會議總結與任務管理系統 - 規格總覽

## 系統概述
將會議內容自動轉化為可追蹤的行動任務（Action Items），從會議 → 摘要 → 任務 → 追蹤 → 提醒，一條龍完成。

---

## 能力模組 (Capabilities)

| 模組 | 描述 | 規格檔案 |
|------|------|----------|
| **Auth** | 使用者認證（註冊、登入、JWT） | [specs/auth/spec.md](specs/auth/spec.md) |
| **Users** | 使用者管理（個人資料、成員列表） | [specs/users/spec.md](specs/users/spec.md) |
| **Meetings** | 會議管理（CRUD、檔案上傳） | [specs/meetings/spec.md](specs/meetings/spec.md) |
| **Summaries** | AI 會議摘要（生成、編輯） | [specs/summaries/spec.md](specs/summaries/spec.md) |
| **Tasks** | 任務管理（AI 抽取、CRUD、狀態流轉） | [specs/tasks/spec.md](specs/tasks/spec.md) |
| **Notifications** | 通知系統（提醒、已讀狀態） | [specs/notifications/spec.md](specs/notifications/spec.md) |

---

## API 端點總覽

### Auth (3 endpoints)
- `POST /api/auth/register` - 註冊
- `POST /api/auth/login` - 登入
- `POST /api/auth/logout` - 登出

### Users (3 endpoints)
- `GET /api/users/me` - 取得當前使用者
- `PATCH /api/users/me` - 更新個人資料
- `GET /api/users` - 使用者列表

### Meetings (6 endpoints)
- `POST /api/meetings` - 建立會議
- `GET /api/meetings` - 會議列表
- `GET /api/meetings/{id}` - 會議詳情
- `PATCH /api/meetings/{id}` - 更新會議
- `DELETE /api/meetings/{id}` - 刪除會議
- `POST /api/meetings/{id}/upload` - 上傳檔案

### Summaries (3 endpoints)
- `POST /api/meetings/{id}/summary` - 生成 AI 摘要
- `GET /api/meetings/{id}/summary` - 取得摘要
- `PATCH /api/meetings/{id}/summary` - 編輯摘要

### Tasks (7 endpoints)
- `POST /api/meetings/{id}/tasks/extract` - AI 抽取任務
- `GET /api/meetings/{id}/tasks` - 會議任務列表
- `GET /api/tasks` - 全域任務列表
- `POST /api/tasks` - 建立任務
- `GET /api/tasks/{id}` - 任務詳情
- `PATCH /api/tasks/{id}` - 更新任務
- `DELETE /api/tasks/{id}` - 刪除任務

### Notifications (3 endpoints)
- `GET /api/notifications` - 通知列表
- `PATCH /api/notifications/{id}/read` - 標記已讀
- `POST /api/notifications/read-all` - 全部標記已讀

**總計：25 個 API 端點**

---

## 資料模型關聯

```
User (1) ────┬──── (*) Meeting
             │           │
             │           ├──── (1) Summary
             │           │
             │           └──── (*) Task ────── Notification
             │                   │
             └───────────────────┘ (assignee)
```

---

## 開發優先順序建議

### Phase 1: 核心基礎
1. **Auth** - 認證系統（JWT）
2. **Users** - 使用者管理
3. **Database Schema** - Prisma 資料模型

### Phase 2: 會議功能
4. **Meetings** - 會議 CRUD
5. **File Upload** - 檔案上傳處理

### Phase 3: AI 功能
6. **Summaries** - AI 摘要生成
7. **Tasks** - AI 任務抽取

### Phase 4: 進階功能
8. **Notifications** - 通知系統
9. **Task Management** - 完整任務管理

---

## 相關文件
- [SDD 設計文件](../docs/SSD.md)
- [OpenAPI 規格](../openapi/openapi.yaml)
- [專案約定](project.md)
