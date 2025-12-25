import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-2xl text-center">
        <h1 className="text-4xl font-bold mb-4">
          AI 智能會議總結與任務管理
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-8">
          將會議內容自動轉化為可追蹤的行動任務，
          從會議 → 摘要 → 任務 → 追蹤 → 提醒，一條龍完成。
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/auth/login"
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            登入
          </Link>
          <Link
            href="/auth/register"
            className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition"
          >
            註冊
          </Link>
        </div>
      </div>
    </main>
  )
}
