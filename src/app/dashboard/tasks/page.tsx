'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Task {
  id: string
  title: string
  description?: string
  status: string
  priority: string
  dueDate?: string
  assignee?: string
  meeting?: {
    id: string
    title: string
  }
}

interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 0 })
  const [statusFilter, setStatusFilter] = useState('')
  const [priorityFilter, setPriorityFilter] = useState('')

  const fetchTasks = async (page = 1) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
      })
      if (statusFilter) params.append('status', statusFilter)
      if (priorityFilter) params.append('priority', priorityFilter)

      const res = await fetch(`/api/tasks?${params}`)
      const data = await res.json()
      if (data.success) {
        setTasks(data.data)
        setMeta(data.meta)
      }
    } catch (error) {
      console.error('Failed to fetch tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
  }, [statusFilter, priorityFilter])

  const handleStatusChange = async (taskId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      })

      if (res.ok) {
        setTasks(tasks.map(task =>
          task.id === taskId ? { ...task, status: newStatus } : task
        ))
      }
    } catch (error) {
      console.error('Failed to update task:', error)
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

  const priorityColors: Record<string, string> = {
    HIGH: 'text-red-600 bg-red-50',
    MEDIUM: 'text-yellow-600 bg-yellow-50',
    LOW: 'text-gray-600 bg-gray-50',
  }

  const priorityLabels: Record<string, string> = {
    HIGH: '高',
    MEDIUM: '中',
    LOW: '低',
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">任務列表</h1>
        <Link
          href="/dashboard/tasks/new"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          + 建立新任務
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4">
        <div className="flex flex-wrap gap-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
          >
            <option value="">所有狀態</option>
            <option value="TODO">待辦</option>
            <option value="IN_PROGRESS">進行中</option>
            <option value="DONE">已完成</option>
          </select>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
          >
            <option value="">所有優先級</option>
            <option value="HIGH">高</option>
            <option value="MEDIUM">中</option>
            <option value="LOW">低</option>
          </select>
        </div>
      </div>

      {/* Task List */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">載入中...</div>
        ) : tasks.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p>尚無任務</p>
            <Link href="/dashboard/tasks/new" className="text-blue-600 hover:underline mt-2 block">
              建立您的第一個任務
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {tasks.map((task) => (
              <div key={task.id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <select
                        value={task.status}
                        onChange={(e) => handleStatusChange(task.id, e.target.value)}
                        className={`px-2 py-1 text-xs rounded-full border-0 cursor-pointer ${statusColors[task.status]}`}
                      >
                        <option value="TODO">待辦</option>
                        <option value="IN_PROGRESS">進行中</option>
                        <option value="DONE">已完成</option>
                      </select>
                      <Link
                        href={`/dashboard/tasks/${task.id}`}
                        className={`font-medium hover:text-blue-600 ${task.status === 'DONE' ? 'line-through text-gray-400' : ''}`}
                      >
                        {task.title}
                      </Link>
                      <span className={`px-2 py-0.5 text-xs rounded ${priorityColors[task.priority]}`}>
                        {priorityLabels[task.priority]}
                      </span>
                    </div>
                    {task.description && (
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2 ml-[100px]">
                        {task.description}
                      </p>
                    )}
                    <div className="flex items-center gap-4 mt-2 ml-[100px] text-xs text-gray-400">
                      {task.dueDate && (
                        <span className={new Date(task.dueDate) < new Date() && task.status !== 'DONE' ? 'text-red-500' : ''}>
                          到期：{new Date(task.dueDate).toLocaleDateString('zh-TW')}
                        </span>
                      )}
                      {task.assignee && <span>負責人：{task.assignee}</span>}
                      {task.meeting && (
                        <Link
                          href={`/dashboard/meetings/${task.meeting.id}`}
                          className="text-blue-500 hover:underline"
                        >
                          來自：{task.meeting.title}
                        </Link>
                      )}
                    </div>
                  </div>
                  <Link
                    href={`/dashboard/tasks/${task.id}`}
                    className="text-sm text-blue-600 hover:underline whitespace-nowrap"
                  >
                    編輯
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <div className="text-sm text-gray-500">
              共 {meta.total} 筆，第 {meta.page} / {meta.totalPages} 頁
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => fetchTasks(meta.page - 1)}
                disabled={meta.page <= 1}
                className="px-3 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                上一頁
              </button>
              <button
                onClick={() => fetchTasks(meta.page + 1)}
                disabled={meta.page >= meta.totalPages}
                className="px-3 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                下一頁
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
