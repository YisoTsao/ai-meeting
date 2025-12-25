# AI Meeting - 專案環境設定指南

這份文件將引導您在新環境（例如公司電腦）中設定並運行此專案。

## 📋 前置需求

### 1. 安裝必要軟體

- **Node.js**: v18.0.0 或以上
  ```bash
  # 使用 nvm 安裝 Node.js
  nvm install 18
  nvm use 18
  ```

- **Bun**: 套件管理器（推薦）
  ```bash
  curl -fsSL https://bun.sh/install | bash
  ```

- **PostgreSQL**: v14 或以上
  - macOS: `brew install postgresql@14`
  - Ubuntu: `sudo apt install postgresql postgresql-contrib`
  - Windows: 下載安裝程式 https://www.postgresql.org/download/

- **Git**: 版本控制
  ```bash
  git --version  # 確認已安裝
  ```

---

## 🗄️ 資料庫設定

### 1. 啟動 PostgreSQL

```bash
# macOS (使用 Homebrew)
brew services start postgresql@14

# Linux
sudo systemctl start postgresql

# 檢查狀態
brew services list  # macOS
sudo systemctl status postgresql  # Linux
```

### 2. 創建資料庫

```bash
# 進入 PostgreSQL 命令列
psql postgres

# 在 psql 中執行
CREATE DATABASE ai_meeting;
CREATE USER ai_meeting_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE ai_meeting TO ai_meeting_user;
\q
```

### 3. 取得資料庫連線字串

格式：
```
postgresql://[使用者名稱]:[密碼]@[主機]:[埠號]/[資料庫名稱]
```

範例：
```
postgresql://ai_meeting_user:your_secure_password@localhost:5432/ai_meeting
```

---

## 🔐 環境變數設定

### 1. 複製環境變數範本

在專案根目錄創建 `.env` 檔案：

```bash
cp .env.example .env  # 如果有範本
# 或直接創建
touch .env
```

### 2. 編輯 `.env` 檔案

```env
# ==================== 資料庫 ====================
DATABASE_URL="postgresql://ai_meeting_user:your_secure_password@localhost:5432/ai_meeting"

# ==================== NextAuth ====================
# 生成秘鑰：openssl rand -base64 32
NEXTAUTH_SECRET="your_nextauth_secret_key_here"
NEXTAUTH_URL="http://localhost:3000"

# ==================== OAuth 提供商 ====================

# GitHub OAuth
# 申請位置: https://github.com/settings/developers
GITHUB_ID="your_github_client_id"
GITHUB_SECRET="your_github_client_secret"

# Google OAuth
# 申請位置: https://console.cloud.google.com/apis/credentials
GOOGLE_ID="your_google_client_id"
GOOGLE_SECRET="your_google_client_secret"

# LINE OAuth
# 申請位置: https://developers.line.biz/console/
LINE_ID="your_line_channel_id"
LINE_SECRET="your_line_channel_secret"

# ==================== OpenAI ====================
# 申請位置: https://platform.openai.com/api-keys
OPENAI_API_KEY="sk-your-openai-api-key"

# ==================== JWT (選填，如使用自訂 JWT) ====================
JWT_SECRET="your_jwt_secret_key_here"

# ==================== Node 環境 ====================
NODE_ENV="development"
```

---

## 🔑 取得 API 金鑰與 OAuth 設定

### OpenAI API Key

1. 前往 https://platform.openai.com/api-keys
2. 登入/註冊 OpenAI 帳號
3. 點選 "Create new secret key"
4. 複製 API 金鑰並貼到 `.env` 的 `OPENAI_API_KEY`

**注意**: 
- 需要有效的付費帳號才能使用 Whisper 和 GPT API
- 音訊轉錄會產生費用（約 $0.006/分鐘）

### GitHub OAuth

1. 前往 https://github.com/settings/developers
2. 點選 "New OAuth App"
3. 填寫資訊：
   - **Application name**: AI Meeting (或任意名稱)
   - **Homepage URL**: `http://localhost:3000`
   - **Authorization callback URL**: `http://localhost:3000/api/auth/callback/github`
4. 建立後取得 `Client ID` 和 `Client Secret`
5. 貼到 `.env` 的 `GITHUB_ID` 和 `GITHUB_SECRET`

### Google OAuth

1. 前往 https://console.cloud.google.com/
2. 創建新專案或選擇現有專案
3. 啟用 "Google+ API"
4. 前往 "APIs & Services" > "Credentials"
5. 點選 "Create Credentials" > "OAuth client ID"
6. 應用程式類型選擇 "Web application"
7. 授權重新導向 URI：`http://localhost:3000/api/auth/callback/google`
8. 取得 `Client ID` 和 `Client Secret`

### LINE OAuth (選填)

1. 前往 https://developers.line.biz/console/
2. 創建新的 Provider 和 Channel
3. Channel 類型選擇 "LINE Login"
4. 設定 Callback URL：`http://localhost:3000/api/auth/callback/line`
5. 取得 `Channel ID` 和 `Channel Secret`

---

## 📦 安裝相依套件

```bash
# 使用 Bun（推薦）
bun install

# 或使用 npm
npm install
```

---

## 🗃️ 資料庫遷移

### 1. 執行 Prisma 遷移

```bash
# 生成 Prisma Client 並執行遷移
bunx prisma migrate dev

# 或分開執行
bunx prisma generate  # 生成 Prisma Client
bunx prisma migrate deploy  # 執行遷移
```

### 2. （選填）填入測試資料

```bash
bunx prisma db seed  # 如果有設定 seed script
```

### 3. 查看資料庫

```bash
# 使用 Prisma Studio（視覺化介面）
bunx prisma studio
# 開啟 http://localhost:5555
```

---

## 🚀 啟動開發伺服器

```bash
bun dev
# 或
npm run dev
```

開啟瀏覽器：http://localhost:3000

---

## 📁 專案結構

```
ai-meeting/
├── prisma/
│   ├── schema.prisma          # 資料庫 Schema
│   └── migrations/            # 遷移檔案
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── api/               # API 路由
│   │   │   ├── auth/          # 認證 API
│   │   │   ├── meetings/      # 會議 API
│   │   │   ├── tasks/         # 任務 API
│   │   │   ├── users/         # 使用者 API
│   │   │   └── notifications/ # 通知 API
│   │   └── dashboard/         # 儀表板頁面
│   ├── lib/                   # 工具函數
│   │   ├── auth.ts            # 認證邏輯
│   │   ├── db.ts              # Prisma Client
│   │   ├── openai.ts          # OpenAI 整合
│   │   └── validations.ts     # Zod 驗證
│   └── components/            # React 元件
├── public/                    # 靜態檔案
├── .env                       # 環境變數（不要提交到 Git）
├── .env.example               # 環境變數範本
└── package.json
```

---

## ✅ 驗證設定

### 1. 檢查資料庫連線

```bash
bunx prisma db pull
# 應該顯示 "Introspected X models"
```

### 2. 測試 API

```bash
# 健康檢查
curl http://localhost:3000/api/health

# 註冊使用者
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'
```

### 3. 測試 OAuth 登入

1. 前往 http://localhost:3000/auth/login
2. 點選 GitHub / Google / LINE 登入
3. 完成 OAuth 流程
4. 應重新導向到儀表板

---

## 🐛 常見問題排解

### 資料庫連線失敗

```bash
# 檢查 PostgreSQL 是否運行
brew services list  # macOS
sudo systemctl status postgresql  # Linux

# 檢查連線字串
psql "postgresql://ai_meeting_user:password@localhost:5432/ai_meeting"
```

### Prisma Client 錯誤

```bash
# 重新生成 Prisma Client
bunx prisma generate

# 清除快取
rm -rf node_modules/.prisma
bun install
```

### OpenAI API 失敗

- 確認 API Key 是否有效
- 檢查 OpenAI 帳號是否有足夠額度
- 查看 API 文件：https://platform.openai.com/docs

### OAuth 登入失敗

1. 確認 Callback URL 設定正確
2. 檢查 Client ID 和 Secret 是否正確
3. 確認 OAuth App 狀態為啟用

### Port 已被佔用

```bash
# 找出佔用 3000 port 的進程
lsof -ti:3000

# 終止進程
kill -9 $(lsof -ti:3000)

# 或使用其他 port
PORT=3001 bun dev
```

---

## 🔒 生產環境部署

### 環境變數變更

```env
NODE_ENV="production"
NEXTAUTH_URL="https://your-domain.com"
DATABASE_URL="postgresql://user:password@production-host:5432/ai_meeting"
```

### OAuth Callback URLs 更新

記得在各 OAuth 提供商設定中更新 Callback URL：
- `https://your-domain.com/api/auth/callback/github`
- `https://your-domain.com/api/auth/callback/google`
- `https://your-domain.com/api/auth/callback/line`

### 建置與部署

```bash
# 建置
bun run build

# 執行遷移（生產環境）
bunx prisma migrate deploy

# 啟動
bun start
```

---

## 📚 相關資源

- [Next.js 文件](https://nextjs.org/docs)
- [Prisma 文件](https://www.prisma.io/docs)
- [NextAuth.js 文件](https://next-auth.js.org/)
- [OpenAI API 文件](https://platform.openai.com/docs)
- [Tailwind CSS 文件](https://tailwindcss.com/docs)

---

## 🆘 需要協助？

如遇到問題：
1. 檢查 `.env` 檔案是否正確設定
2. 查看終端機錯誤訊息
3. 檢查瀏覽器 Console
4. 參考此文件的常見問題排解

---

**最後更新**: 2025年12月25日
