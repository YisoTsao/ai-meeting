'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface Notification {
  id: string
  type: string
  title: string
  message: string
  isRead: boolean
  referenceType?: string
  referenceId?: string
  createdAt: string
}

interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 20, total: 0, totalPages: 0 })

  const fetchNotifications = async (page = 1) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/notifications?page=${page}&limit=20`)
      const data = await res.json()
      if (data.success) {
        setNotifications(data.data)
        setMeta(data.meta)
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchNotifications()
  }, [])

  const handleMarkAsRead = async (id: string) => {
    try {
      const res = await fetch(`/api/notifications/${id}/read`, {
        method: 'PATCH',
      })
      if (res.ok) {
        setNotifications(notifications.map(n =>
          n.id === id ? { ...n, isRead: true } : n
        ))
      }
    } catch (error) {
      console.error('Failed to mark as read:', error)
    }
  }

  const handleMarkAllAsRead = async () => {
    try {
      const res = await fetch('/api/notifications/read-all', {
        method: 'PATCH',
      })
      if (res.ok) {
        setNotifications(notifications.map(n => ({ ...n, isRead: true })))
      }
    } catch (error) {
      console.error('Failed to mark all as read:', error)
    }
  }

  const typeIcons: Record<string, string> = {
    MEETING_COMPLETED: '📋',
    TASK_ASSIGNED: '✅',
    TASK_DUE_SOON: '⏰',
    SUMMARY_READY: '📝',
    SYSTEM: '🔔',
  }

  const getNotificationLink = (notification: Notification) => {
    if (notification.referenceType === 'MEETING' && notification.referenceId) {
      return `/dashboard/meetings/${notification.referenceId}`
    }
    if (notification.referenceType === 'TASK' && notification.referenceId) {
      return `/dashboard/tasks/${notification.referenceId}`
    }
    return null
  }

  const unreadCount = notifications.filter(n => !n.isRead).length

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">通知</h1>
          {unreadCount > 0 && (
            <p className="text-sm text-gray-500">您有 {unreadCount} 則未讀通知</p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="px-4 py-2 text-sm text-blue-600 hover:text-blue-700"
          >
            全部標為已讀
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">載入中...</div>
        ) : notifications.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p>沒有通知</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {notifications.map((notification) => {
              const link = getNotificationLink(notification)
              const content = (
                <div
                  className={`p-4 flex items-start gap-4 ${!notification.isRead ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                >
                  <div className="text-2xl">{typeIcons[notification.type] || '🔔'}</div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className={`font-medium ${!notification.isRead ? 'text-blue-900 dark:text-blue-100' : ''}`}>
                          {notification.title}
                        </p>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                          {notification.message}
                        </p>
                      </div>
                      {!notification.isRead && (
                        <button
                          onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            handleMarkAsRead(notification.id)
                          }}
                          className="text-xs text-blue-600 hover:underline whitespace-nowrap"
                        >
                          標為已讀
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(notification.createdAt).toLocaleString('zh-TW')}
                    </p>
                  </div>
                </div>
              )

              return link ? (
                <Link
                  key={notification.id}
                  href={link}
                  className="block hover:bg-gray-50 dark:hover:bg-gray-700"
                  onClick={() => !notification.isRead && handleMarkAsRead(notification.id)}
                >
                  {content}
                </Link>
              ) : (
                <div key={notification.id}>{content}</div>
              )
            })}
          </div>
        )}

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <div className="text-sm text-gray-500">
              共 {meta.total} 則通知
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => fetchNotifications(meta.page - 1)}
                disabled={meta.page <= 1}
                className="px-3 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                上一頁
              </button>
              <button
                onClick={() => fetchNotifications(meta.page + 1)}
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
