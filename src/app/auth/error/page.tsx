'use client'

import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { Suspense } from 'react'

function ErrorContent() {
  const searchParams = useSearchParams()
  const error = searchParams.get('error')

  const errorMessages: Record<string, string> = {
    Configuration: '伺服器配置錯誤，請聯繫管理員。',
    AccessDenied: '您沒有權限存取此資源。',
    Verification: '驗證連結已過期或無效。',
    OAuthSignin: 'OAuth 登入時發生錯誤。',
    OAuthCallback: 'OAuth 回調處理時發生錯誤。',
    OAuthCreateAccount: '無法使用此 OAuth 帳號建立使用者。',
    EmailCreateAccount: '無法使用此 Email 建立使用者。',
    Callback: '回調處理時發生錯誤。',
    OAuthAccountNotLinked: '此 Email 已經使用其他方式登入，請使用原本的登入方式。',
    EmailSignin: '發送驗證信時發生錯誤。',
    CredentialsSignin: '帳號或密碼錯誤，請重新確認。',
    SessionRequired: '請先登入以存取此頁面。',
    Default: '發生未知錯誤，請稍後再試。',
  }

  const message = error ? errorMessages[error] || errorMessages.Default : errorMessages.Default

  return (
    <main className="min-h-screen flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-md text-center">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-8">
          <div className="w-16 h-16 mx-auto mb-4 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold mb-2">登入失敗</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{message}</p>
          <div className="space-y-3">
            <Link
              href="/auth/login"
              className="block w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
            >
              重新登入
            </Link>
            <Link
              href="/"
              className="block w-full py-2 px-4 border border-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
            >
              返回首頁
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen flex items-center justify-center p-4 bg-gray-50 dark:bg-gray-900">
        <div className="text-gray-500">載入中...</div>
      </main>
    }>
      <ErrorContent />
    </Suspense>
  )
}
