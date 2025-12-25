'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function NewMeetingPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formData, setFormData] = useState({
    title: '',
    description: '',
  })
  const [file, setFile] = useState<File | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      // Step 1: Create the meeting
      const createRes = await fetch('/api/meetings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const createData = await createRes.json()

      if (!createRes.ok) {
        throw new Error(createData.error || createData.message || '建立會議失敗')
      }

      // API 直接回傳會議物件
      const meetingId = createData.id

      // Step 2: Upload file if provided
      if (file) {
        const uploadData = new FormData()
        uploadData.append('file', file)

        const uploadRes = await fetch(`/api/meetings/${meetingId}/upload`, {
          method: 'POST',
          body: uploadData,
        })

        if (!uploadRes.ok) {
          const uploadError = await uploadRes.json()
          console.error('File upload failed:', uploadError)
          // Continue anyway - meeting was created
        }
      }

      router.push(`/dashboard/meetings/${meetingId}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : '建立會議失敗')
    } finally {
      setLoading(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile) {
      // Validate file type
      const allowedTypes = ['audio/mpeg', 'audio/wav', 'audio/webm', 'video/mp4', 'video/webm', 'text/plain']
      if (!allowedTypes.includes(selectedFile.type)) {
        setError('不支援的檔案格式。支援格式：MP3, WAV, WebM, MP4, TXT')
        return
      }
      // Validate file size (max 100MB)
      if (selectedFile.size > 100 * 1024 * 1024) {
        setError('檔案大小不能超過 100MB')
        return
      }
      setFile(selectedFile)
      setError('')
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">建立新會議</h1>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 space-y-6">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="title" className="block text-sm font-medium mb-2">
            會議標題 <span className="text-red-500">*</span>
          </label>
          <input
            id="title"
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
            placeholder="例如：週一團隊例會"
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium mb-2">
            會議描述
          </label>
          <textarea
            id="description"
            rows={4}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600"
            placeholder="會議的詳細說明..."
          />
        </div>

        <div>
          <label htmlFor="file" className="block text-sm font-medium mb-2">
            上傳會議檔案
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition cursor-pointer">
            <input
              id="file"
              type="file"
              accept="audio/*,video/*,.txt"
              onChange={handleFileChange}
              className="hidden"
            />
            <label htmlFor="file" className="cursor-pointer">
              {file ? (
                <div className="space-y-2">
                  <svg className="w-12 h-12 mx-auto text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-sm font-medium">{file.name}</p>
                  <p className="text-xs text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              ) : (
                <div className="space-y-2">
                  <svg className="w-12 h-12 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p className="text-sm">點擊或拖曳檔案至此上傳</p>
                  <p className="text-xs text-gray-500">支援 MP3, WAV, WebM, MP4, TXT（最大 100MB）</p>
                </div>
              )}
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-4 pt-4">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            {loading ? '建立中...' : '建立會議'}
          </button>
        </div>
      </form>
    </div>
  )
}
