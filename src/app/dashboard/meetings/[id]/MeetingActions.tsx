'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

interface Props {
  meetingId: string
  status: string
  hasTranscript: boolean
}

export default function MeetingActions({ meetingId, status, hasTranscript }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [actionType, setActionType] = useState<string | null>(null)

  const handleTranscribe = async () => {
    if (!confirm('確定要開始轉錄和生成摘要嗎？這可能需要幾分鐘時間。')) return

    setLoading(true)
    setActionType('transcribe')

    try {
      const res = await fetch(`/api/meetings/${meetingId}/transcribe`, {
        method: 'POST',
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || '轉錄失敗')
      }

      alert('轉錄和摘要生成已完成！')
      router.refresh()
    } catch (error) {
      alert(error instanceof Error ? error.message : '操作失敗')
    } finally {
      setLoading(false)
      setActionType(null)
    }
  }

  const handleGenerateSummary = async () => {
    if (!confirm('確定要生成會議摘要嗎？')) return

    setLoading(true)
    setActionType('summary')

    try {
      const res = await fetch(`/api/meetings/${meetingId}/summary`, {
        method: 'POST',
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error?.message || '生成摘要失敗')
      }

      router.refresh()
    } catch (error) {
      alert(error instanceof Error ? error.message : '操作失敗')
    } finally {
      setLoading(false)
      setActionType(null)
    }
  }

  const handleExtractTasks = async () => {
    if (!confirm('確定要從會議中抽取任務嗎？')) return

    setLoading(true)
    setActionType('tasks')

    try {
      const res = await fetch(`/api/meetings/${meetingId}/tasks/extract`, {
        method: 'POST',
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error?.message || '抽取任務失敗')
      }

      router.refresh()
    } catch (error) {
      alert(error instanceof Error ? error.message : '操作失敗')
    } finally {
      setLoading(false)
      setActionType(null)
    }
  }

  const handleDelete = async () => {
    if (!confirm('確定要刪除這個會議嗎？此操作無法復原。')) return

    setLoading(true)
    setActionType('delete')

    try {
      const res = await fetch(`/api/meetings/${meetingId}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error?.message || '刪除失敗')
      }

      router.push('/dashboard/meetings')
    } catch (error) {
      alert(error instanceof Error ? error.message : '操作失敗')
      setLoading(false)
      setActionType(null)
    }
  }

  return (
    <div className="flex gap-2 flex-wrap">
      {/* 如果是音訊檔案且尚未轉錄，顯示轉錄按鈕 */}
      {status === 'PENDING' && !hasTranscript && (
        <button
          onClick={handleTranscribe}
          disabled={loading}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm"
        >
          {loading && actionType === 'transcribe' ? '處理中...' : '開始轉錄並生成摘要'}
        </button>
      )}

      {/* 處理中狀態 */}
      {status === 'PROCESSING' && (
        <div className="px-4 py-2 bg-blue-100 text-blue-800 rounded-lg text-sm flex items-center gap-2">
          <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span>處理中...</span>
        </div>
      )}

      {status === 'COMPLETED' && hasTranscript && (
        <>
          <button
            onClick={handleGenerateSummary}
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm"
          >
            {loading && actionType === 'summary' ? '生成中...' : '重新生成摘要'}
          </button>
          <button
            onClick={handleExtractTasks}
            disabled={loading}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm"
          >
            {loading && actionType === 'tasks' ? '抽取中...' : '抽取任務'}
          </button>
        </>
      )}
      <button
        onClick={handleDelete}
        disabled={loading}
        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition text-sm"
      >
        {loading && actionType === 'delete' ? '刪除中...' : '刪除會議'}
      </button>
    </div>
  )
}
