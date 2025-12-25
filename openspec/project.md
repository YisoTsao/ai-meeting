# Project Context

## Purpose
AI 智能會議總結與任務管理系統 - 一個 AI 驅動的 Web App，將會議內容自動轉化為可追蹤的行動任務（Action Items），從會議 → 摘要 → 任務 → 追蹤 → 提醒，一條龍完成。

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT (Bearer Token)
- **AI**: LLM API (ChatGPT / Claude)
- **Package Manager**: Bun

## Project Conventions

### Code Style
- 使用 TypeScript strict mode，禁止 `any` 類型
- 使用 Zod 進行 API 邊界驗證
- 元件命名使用 PascalCase
- 函數和變數使用 camelCase
- 檔案命名使用 kebab-case

### Architecture Patterns
- **Server Components by default**: 除非需要互動性，否則預設使用 RSC
- **Data Fetching**: 優先在 Server Components 中 fetch
- **Client Components**: 使用 `'use client'` 標記，並保持最小化
- **API Routes**: 放在 `src/app/api/[endpoint]/route.ts`
- **Shared Components**: 放在 `src/components/`
- **Utilities**: 放在 `src/lib/`

### Folder Structure
```
src/
├── app/                   # App Router pages and API routes
│   ├── api/               # API endpoints
│   ├── (auth)/            # Auth route group
│   ├── dashboard/         # Dashboard pages
│   ├── meetings/          # Meeting pages
│   └── tasks/             # Task pages
├── components/            # Reusable components
│   ├── ui/                # Base UI components
│   └── [feature]/         # Feature-specific components
├── lib/                   # Utilities and helpers
│   ├── db.ts              # Prisma client
│   ├── auth.ts            # Auth utilities
│   └── ai.ts              # AI service utilities
└── types/                 # TypeScript types
```

### Testing Strategy
- Unit tests: Vitest
- E2E tests: Playwright (未來擴充)
- API tests: 使用 Zod schema 驗證

### Git Workflow
- Main branch: `main`
- Feature branches: `feature/[feature-name]`
- Commit message: Conventional Commits format

## Domain Context
- **Meeting**: 會議記錄，可上傳音訊或文字檔案
- **Summary**: AI 生成的會議摘要，包含重點、決策、主題
- **Task/Action Item**: 從會議抽取的可執行任務
- **Notification**: 使用者通知（到期提醒、狀態變更等）

## Important Constraints
- 單次會議處理時間 < 30 秒
- 檔案上傳大小限制 100MB
- AI 失敗時可 fallback 為人工操作
- 所有 API 需要 JWT 認證（除了 auth endpoints）

## External Dependencies
- LLM API (OpenAI / Anthropic)
- PostgreSQL Database
- File Storage (Local / S3)
