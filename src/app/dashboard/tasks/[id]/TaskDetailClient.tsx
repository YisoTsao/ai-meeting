'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface Task {
  id: string
  title: string
  description?: string
  status: string
  priority: string
  dueDate?: string
  assignee?: string
  meetingId?: string
  meeting?: {
    id: string
    title: string
  }
  createdAt: string
  updatedAt: string
}

interface Meeting {
  id: string
  title: string
}

export default function TaskDetailClient({ taskId }: { taskId: string }) {
  const router = useRouter()
  const [task, setTask] = useState<Task | null>(null)
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'TODO',
    priority: 'MEDIUM',
    dueDate: '',
    assignee: '',
    meetingId: '',
  })

  useEffect(() => {
    Promise.all([
      fetch(`/api/tasks/${taskId}`).then(res => res.json()),
      fetch('/api/meetings?limit=100').then(res => res.json()),
    ]).then(([taskData, meetingsData]) => {
      if (taskData.success) {
        setTask(taskData.data)
        setFormData({
          title: taskData.data.title,
          description: taskData.data.description || '',
          status: taskData.data.status,
          priority: taskData.data.priority,
          dueDate: taskData.data.dueDate ? taskData.data.dueDate.split('T')[0] : '',
          assignee: taskData.data.assignee || '',
          meetingId: taskData.data.meetingId || '',
        })
      }
      if (meetingsData.success) {
        setMeetings(meetingsData.data)
      }
      setLoading(false)
    }).catch(err => {
      setError('載入任務失敗')
      setLoading(false)
    })
  }, [taskId])

  const handleSave = async () => {
    setSaving(true)
    setError('')

    try {
      const payload = {
        ...formData,
        dueDate: formData.dueDate ? new Date(formData.dueDate).toISOString() : null,
        meetingId: formData.meetingId || null,
      }

      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error?.message || '更新任務失敗')
      }

      setTask(data.data)
      setIsEditing(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : '更新任務失敗')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('確定要刪除這個任務嗎？此操作無法復原。')) return

    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error?.message || '刪除失敗')
      }

      router.push('/dashboard/tasks')
    } catch (err) {
      alert(err instanceof Error ? err.message : '刪除失敗')
    }
  }

  const statusColors: Record<string, string> = {
    TODO: 'bg-yellow-100 text-yellow-800',
    IN_PROGRESS: 'bg-blue-100 text-blue-800',
    DONE: 'bg-green-100 text-green-800',
  }

  const statusLabels: Record<string, string> = {
    TODO: '待辦',
    IN_PROGRESS: '進行中',
    DONE: '已完成',
  }

  const priorityLabels: Record<string, string> = {
    HIGH: '高',
    MEDIUM: '中',
    LOW: '低',
  }

  if (loading) {
    return <div className="p-8 text-center text-gray-500">載入中...</div>
  }

  if (!task) {
    return <div className="p-8 text-center text-gray-500">任務不存在</div>
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <Link
            href="/dashboard/tasks"
            className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 mb-2"
          >
            ← 返回任務列表
          </Link>
          {isEditing ? (
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="text-2xl font-bold w-full px-2 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          ) : (
            <h1 className="text-2xl font-bold">{task.title}</h1>
          )}
        </div>
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition text-sm"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition text-sm"
              >
                {saving ? '儲存中...' : '儲存'}
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
              >
                編輯
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm"
              >
                刪除
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 space-y-6">
        {/* Status & Priority */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-2">狀態</label>
            {isEditing ? (
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
              >
                <option value="TODO">待辦</option>
                <option value="IN_PROGRESS">進行中</option>
                <option value="DONE">已完成</option>
              </select>
            ) : (
              <span className={`px-3 py-1 text-sm rounded-full ${statusColors[task.status]}`}>
                {statusLabels[task.status]}
              </span>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-2">優先級</label>
            {isEditing ? (
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
              >
                <option value="LOW">低</option>
                <option value="MEDIUM">中</option>
                <option value="HIGH">高</option>
              </select>
            ) : (
              <span className="text-gray-700 dark:text-gray-300">{priorityLabels[task.priority]}</span>
            )}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-2">描述</label>
          {isEditing ? (
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
            />
          ) : (
            <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
              {task.description || '無描述'}
            </p>
          )}
        </div>

        {/* Due Date & Assignee */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-2">到期日期</label>
            {isEditing ? (
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
              />
            ) : (
              <span className="text-gray-700 dark:text-gray-300">
                {task.dueDate ? new Date(task.dueDate).toLocaleDateString('zh-TW') : '未設定'}
              </span>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500 mb-2">負責人</label>
            {isEditing ? (
              <input
                type="text"
                value={formData.assignee}
                onChange={(e) => setFormData({ ...formData, assignee: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
              />
            ) : (
              <span className="text-gray-700 dark:text-gray-300">{task.assignee || '未指派'}</span>
            )}
          </div>
        </div>

        {/* Related Meeting */}
        <div>
          <label className="block text-sm font-medium text-gray-500 mb-2">關聯會議</label>
          {isEditing ? (
            <select
              value={formData.meetingId}
              onChange={(e) => setFormData({ ...formData, meetingId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
            >
              <option value="">不關聯會議</option>
              {meetings.map((meeting) => (
                <option key={meeting.id} value={meeting.id}>
                  {meeting.title}
                </option>
              ))}
            </select>
          ) : task.meeting ? (
            <Link
              href={`/dashboard/meetings/${task.meeting.id}`}
              className="text-blue-600 hover:underline"
            >
              {task.meeting.title}
            </Link>
          ) : (
            <span className="text-gray-500">無關聯會議</span>
          )}
        </div>

        {/* Timestamps */}
        <div className="pt-4 border-t border-gray-200 dark:border-gray-700 text-sm text-gray-500">
          <p>建立時間：{new Date(task.createdAt).toLocaleString('zh-TW')}</p>
          <p>更新時間：{new Date(task.updatedAt).toLocaleString('zh-TW')}</p>
        </div>
      </div>
    </div>
  )
}
