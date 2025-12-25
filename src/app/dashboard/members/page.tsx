'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'

interface User {
  id: string
  name: string | null
  email: string
  image: string | null
  jobTitle: string | null
  priority: number
  createdAt: string
}

interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export default function MembersPage() {
  const [members, setMembers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [meta, setMeta] = useState<PaginationMeta>({ page: 1, limit: 20, total: 0, totalPages: 0 })
  const [editingMember, setEditingMember] = useState<User | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    jobTitle: '',
    priority: 0,
  })

  const fetchMembers = async (page = 1) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/users?page=${page}&limit=20`)
      const data = await res.json()
      if (data.success) {
        setMembers(data.data)
        setMeta(data.meta)
      }
    } catch (error) {
      console.error('Failed to fetch members:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMembers()
  }, [])

  const handleEdit = (member: User) => {
    setEditingMember(member)
    setFormData({
      name: member.name || '',
      jobTitle: member.jobTitle || '',
      priority: member.priority,
    })
  }

  const handleSave = async () => {
    if (!editingMember) return

    try {
      const res = await fetch(`/api/users/${editingMember.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      if (res.ok) {
        setEditingMember(null)
        fetchMembers(meta.page)
      } else {
        const data = await res.json()
        alert(data.error || '更新失敗')
      }
    } catch (error) {
      console.error('Failed to update member:', error)
      alert('更新失敗')
    }
  }

  const handleDelete = async (member: User) => {
    if (!confirm(`確定要刪除成員「${member.name || member.email}」嗎？`)) return

    try {
      const res = await fetch(`/api/users/${member.id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        fetchMembers(meta.page)
      } else {
        const data = await res.json()
        alert(data.error || '刪除失敗')
      }
    } catch (error) {
      console.error('Failed to delete member:', error)
      alert('刪除失敗')
    }
  }

  const getPriorityBadge = (priority: number) => {
    if (priority >= 80) return <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">高優先</span>
    if (priority >= 50) return <span className="px-2 py-1 text-xs bg-yellow-100 text-yellow-800 rounded-full">中優先</span>
    return <span className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">低優先</span>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">團隊成員</h1>
        <div className="text-sm text-gray-500">
          共 {meta.total} 位成員
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">載入中...</div>
        ) : members.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            尚無成員
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
            {members.map((member) => (
              <div
                key={member.id}
                className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3 flex-1">
                    {member.image ? (
                      <img
                        src={member.image}
                        alt={member.name || member.email}
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                        <span className="text-xl font-semibold text-blue-600 dark:text-blue-300">
                          {(member.name || member.email).charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium truncate">
                        {member.name || '未命名'}
                      </h3>
                      <p className="text-sm text-gray-500 truncate">
                        {member.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEdit(member)}
                      className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                      title="編輯"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleDelete(member)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded"
                      title="刪除"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
                <div className="space-y-2 text-sm">
                  {member.jobTitle && (
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      <span className="text-gray-600 dark:text-gray-300">{member.jobTitle}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      <span className="text-gray-600 dark:text-gray-300">優先級: {member.priority}</span>
                    </div>
                    {getPriorityBadge(member.priority)}
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                  <div className="text-xs text-gray-500">
                    加入時間：{new Date(member.createdAt).toLocaleDateString('zh-TW')}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {meta.totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <div className="text-sm text-gray-500">
              第 {meta.page} / {meta.totalPages} 頁
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => fetchMembers(meta.page - 1)}
                disabled={meta.page <= 1}
                className="px-3 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                上一頁
              </button>
              <button
                onClick={() => fetchMembers(meta.page + 1)}
                disabled={meta.page >= meta.totalPages}
                className="px-3 py-1 border rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                下一頁
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editingMember && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full">
            <h2 className="text-xl font-bold mb-4">編輯成員</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">姓名</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">職位</label>
                <input
                  type="text"
                  value={formData.jobTitle}
                  onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                  placeholder="例如：前端工程師、UI 設計師"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  優先級 (0-100)
                  <span className="text-xs text-gray-500 ml-2">數字越大優先級越高</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleSave}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                儲存
              </button>
              <button
                onClick={() => setEditingMember(null)}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
