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

* 參與會議
* 檢視會議摘要
* 被指派任務
* 更新任務狀態

### 2.2 管理者（Admin / Host）

* 建立與上傳會議
* 編輯 AI 產生的摘要與任務
* 指派/重指派任務
* 檢視團隊執行進度

---

## 3. 核心使用情境（Use Cases）

### UC-01：上傳會議內容

* 使用者可上傳：

  * 會議錄音檔（mp3 / wav）
  * 會議逐字稿（txt / doc / pdf）
* 系統會進行內容解析與儲存

### UC-02：AI 會議摘要

* 系統自動產生：

  * 會議重點摘要
  * 決策事項（Decisions）
  * 討論主題（Topics）

### UC-03：AI 任務（Action Items）抽取

* 從會議內容中自動抽取：

  * 任務描述
  * 負責人（若可辨識）
  * 截止時間（若有提及）
* 任務格式標準化

### UC-04：任務管理與追蹤

* 任務狀態：

  * TODO
  * IN_PROGRESS
  * DONE
* 支援手動調整與補充

### UC-05：提醒與通知

* 任務即將到期提醒
* 任務狀態更新通知
* 支援 Email / Slack（未來擴充）

---

## 4. 功能需求（Functional Requirements）

### 4.1 會議模組（Meeting）

* 建立 / 編輯 / 刪除會議
* 上傳與管理會議檔案
* 顯示 AI 生成摘要

### 4.2 摘要模組（Summary）

* AI 生成會議摘要
* 支援人工編輯
* 可重新生成

### 4.3 任務模組（Task / Action Item）

* AI 自動抽取任務
* CRUD 任務
* 任務狀態流轉
* 任務與會議關聯

### 4.4 通知模組（Notification）

* 到期提醒
* 狀態變更提醒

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

### Meeting

* id: string
* title: string
* description: string
* createdAt: datetime

### Summary

* id: string
* meetingId: string
* content: text

### Task

* id: string
* meetingId: string
* title: string
* assignee: string | null
* dueDate: datetime | null
* status: enum(TODO, IN_PROGRESS, DONE)

---

## 8. API 設計原則（For OpenAPI Generation）

* RESTful
* JSON 為主要格式
* 清楚的 resource 命名

### Resource Examples

* /api/meetings
* /api/meetings/{id}
* /api/meetings/{id}/summary
* /api/tasks
* /api/tasks/{id}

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
