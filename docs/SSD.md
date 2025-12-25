# AI 智能會議總結與任務管理系統（SDD）

> 本文件為 **Software Design Document (SDD)**，目標是讓 VS Code Copilot / AI 工具能理解產品構想，並據此產出 **OpenAPI / OpenSpec 規格**。

---

## 1. 專案概述（Overview）

本專案是一個 **AI 驅動的 Web App**，目標是將「會議內容」自動轉化為「可追蹤的行動任務（Action Items）」，補足現有會議記錄工具僅停留在摘要層級的問題。

### 核心價值

* 從會議 → 摘要 → 任務 → 追蹤 → 提醒，一條龍完成
* 減少人工作業（手動整理、指派、追蹤）
* 成為會議後執行力的中樞

---

## 2. 使用者角色（User Roles）

### 2.1 一般使用者（Member）

* 註冊與登入系統
* 參與會議
* 檢視會議摘要
* 被指派任務
* 更新任務狀態
* 接收任務提醒通知

### 2.2 管理者（Admin / Host）

* 建立與上傳會議
* 上傳會議錄音檔或逐字稿
* 編輯 AI 產生的摘要與任務
* 指派/重指派任務
* 檢視團隊執行進度
* 管理團隊成員

---

## 3. 核心使用情境（Use Cases）

### UC-00：使用者認證

* 使用者可註冊新帳號（Email + 密碼）
* 使用者可登入系統取得存取權限
* 系統發放 JWT Token 進行身份驗證
* 使用者可登出系統

### UC-01：上傳會議內容

* 使用者可上傳：

  * 會議錄音檔（mp3 / wav / m4a）
  * 會議逐字稿（txt / doc / pdf）
* 系統會進行內容解析與儲存
* 支援檔案大小限制（最大 100MB）
* 顯示上傳進度與處理狀態

### UC-02：AI 會議摘要

* 系統自動產生：

  * 會議重點摘要
  * 決策事項（Decisions）
  * 討論主題（Topics）
* 支援重新生成摘要
* 顯示 AI 處理進度狀態

### UC-03：AI 任務（Action Items）抽取

* 從會議內容中自動抽取：

  * 任務描述
  * 負責人（若可辨識）
  * 截止時間（若有提及）
* 任務格式標準化
* 支援重新抽取任務

### UC-04：任務管理與追蹤

* 任務狀態：

  * TODO（待辦）
  * IN_PROGRESS（進行中）
  * DONE（已完成）
* 支援手動調整與補充
* 支援任務優先級設定（HIGH / MEDIUM / LOW）
* 任務可重新指派
* 支援任務刪除

### UC-05：提醒與通知

* 任務即將到期提醒（到期前 24 小時）
* 任務狀態更新通知
* 新任務指派通知
* 支援標記通知為已讀
* 支援 Email / Slack（未來擴充）

---

## 4. 功能需求（Functional Requirements）

### 4.1 認證模組（Auth）

* 使用者註冊（Email + 密碼）
* 使用者登入 / 登出
* JWT Token 身份驗證
* 密碼重設（未來擴充）

### 4.2 使用者模組（User）

* 取得當前使用者資訊
* 更新個人資料
* 列出團隊成員

### 4.3 會議模組（Meeting）

* 建立 / 編輯 / 刪除會議
* 上傳與管理會議檔案（音訊、文字）
* 顯示 AI 生成摘要
* 會議列表查詢與篩選

### 4.4 摘要模組（Summary）

* AI 生成會議摘要
* 支援人工編輯摘要
* 可重新生成摘要
* 摘要版本歷史（未來擴充）

### 4.5 任務模組（Task / Action Item）

* AI 自動抽取任務
* CRUD 任務（建立、讀取、更新、刪除）
* 任務狀態流轉
* 任務與會議關聯
* 全域任務列表（跨會議）
* 任務篩選（狀態、指派人、到期日）

### 4.6 通知模組（Notification）

* 到期提醒通知
* 狀態變更提醒
* 新任務指派通知
* 通知列表查詢
* 標記通知為已讀
* 批量標記已讀

---

## 5. 非功能需求（Non-Functional Requirements）

* 可擴展（未來支援多會議、多專案）
* 良好效能（單次會議處理 < 30s）
* AI 失敗時可 fallback 為人工操作
* API 為 RESTful 設計

---

## 6. 技術架構（Technical Stack）

### 前端

* Next.js (App Router)
* React
* TypeScript
* Tailwind CSS

### 後端

* Next.js API Routes (Server Actions / Route Handlers)
* Node.js

### AI

* LLM API（如 ChatGPT / Claude）
* Prompt-based 任務抽取

### 資料庫

* PostgreSQL
* ORM：Prisma

---

## 7. 資料模型（Data Models - Draft）

### User

* id: string (UUID)
* email: string (unique)
* name: string
* passwordHash: string
* role: enum(MEMBER, ADMIN)
* avatarUrl: string | null
* createdAt: datetime
* updatedAt: datetime

### Meeting

* id: string (UUID)
* title: string
* description: string | null
* transcript: text | null（逐字稿內容）
* fileUrl: string | null（上傳檔案路徑）
* fileType: enum(AUDIO, TEXT) | null
* status: enum(PENDING, PROCESSING, COMPLETED, FAILED)
* createdById: string（關聯 User）
* createdAt: datetime
* updatedAt: datetime

### Summary

* id: string (UUID)
* meetingId: string（關聯 Meeting）
* content: text（摘要內容）
* decisions: text | null（決策事項，JSON 格式）
* topics: text | null（討論主題，JSON 格式）
* createdAt: datetime
* updatedAt: datetime

### Task

* id: string (UUID)
* meetingId: string（關聯 Meeting）
* title: string
* description: text | null
* assigneeId: string | null（關聯 User）
* dueDate: datetime | null
* priority: enum(HIGH, MEDIUM, LOW)
* status: enum(TODO, IN_PROGRESS, DONE)
* createdAt: datetime
* updatedAt: datetime

### Notification

* id: string (UUID)
* userId: string（關聯 User）
* type: enum(TASK_ASSIGNED, TASK_DUE_SOON, TASK_STATUS_CHANGED, MEETING_SUMMARY_READY)
* title: string
* message: text
* referenceId: string | null（關聯的 Task 或 Meeting ID）
* referenceType: enum(TASK, MEETING) | null
* isRead: boolean
* createdAt: datetime

---

## 8. API 設計原則（For OpenAPI Generation）

* RESTful
* JSON 為主要格式
* 清楚的 resource 命名
* 統一錯誤回應格式
* JWT Bearer Token 認證

### Resource Examples

**認證相關**
* POST /api/auth/register - 註冊
* POST /api/auth/login - 登入
* POST /api/auth/logout - 登出

**使用者相關**
* GET /api/users/me - 取得當前使用者
* PATCH /api/users/me - 更新個人資料
* GET /api/users - 列出使用者（管理員）

**會議相關**
* GET /api/meetings - 會議列表
* POST /api/meetings - 建立會議
* GET /api/meetings/{id} - 會議詳情
* PATCH /api/meetings/{id} - 更新會議
* DELETE /api/meetings/{id} - 刪除會議
* POST /api/meetings/{id}/upload - 上傳會議檔案

**摘要相關**
* POST /api/meetings/{id}/summary - 生成 AI 摘要
* GET /api/meetings/{id}/summary - 取得摘要
* PATCH /api/meetings/{id}/summary - 編輯摘要

**任務相關**
* POST /api/meetings/{id}/tasks/extract - AI 抽取任務
* GET /api/meetings/{id}/tasks - 會議任務列表
* GET /api/tasks - 全域任務列表
* POST /api/tasks - 手動建立任務
* GET /api/tasks/{id} - 任務詳情
* PATCH /api/tasks/{id} - 更新任務
* DELETE /api/tasks/{id} - 刪除任務

**通知相關**
* GET /api/notifications - 通知列表
* PATCH /api/notifications/{id}/read - 標記已讀
* POST /api/notifications/read-all - 全部標記已讀

---

## 9. AI 行為規範（Prompt Guideline）

### 摘要生成

* 聚焦於：決策、重點、結論

### 任務抽取

* 僅抽取明確可執行事項
* 不臆測負責人
* 不產生不存在的 deadline

---

## 10. 未來擴充（Out of MVP Scope）

* Jira / Notion / Asana 整合
* 向量搜尋（會議知識庫）
* 多語言即時翻譯
* 行動裝置 App

---

## 11. 目標

本 SDD 文件目標是：

* 作為產品規格說明
* 讓 AI（Copilot / LLM）能生成 OpenAPI Spec
* 加速全端 Web App 的開發
