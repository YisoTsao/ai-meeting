import Link from 'next/link'
import { notFound } from 'next/navigation'
import { prisma } from '@/lib/db'
import MeetingActions from './MeetingActions'

interface Props {
  params: Promise<{ id: string }>
}

export default async function MeetingDetailPage({ params }: Props) {
  const { id } = await params

  const meeting = await prisma.meeting.findUnique({
    where: { id },
    include: {
      tasks: {
        include: {
          assignee: {
            select: { id: true, name: true, email: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
      summary: true,
    },
    // 明確選擇所有需要的欄位，包括 transcript
  })

  if (!meeting) {
    notFound()
  }

  const statusColors: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    PROCESSING: 'bg-blue-100 text-blue-800',
    COMPLETED: 'bg-green-100 text-green-800',
    FAILED: 'bg-red-100 text-red-800',
  }

  const statusLabels: Record<string, string> = {
    PENDING: '等待中',
    PROCESSING: '處理中',
    COMPLETED: '已完成',
    FAILED: '失敗',
  }

  const taskStatusColors: Record<string, string> = {
    TODO: 'bg-yellow-100 text-yellow-800',
    IN_PROGRESS: 'bg-blue-100 text-blue-800',
    DONE: 'bg-green-100 text-green-800',
  }

  const priorityColors: Record<string, string> = {
    HIGH: 'text-red-600',
    MEDIUM: 'text-yellow-600',
    LOW: 'text-gray-600',
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <Link
            href="/dashboard/meetings"
            className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1 mb-2"
          >
            ← 返回會議列表
          </Link>
          <h1 className="text-2xl font-bold">{meeting.title}</h1>
          <div className="flex items-center gap-4 mt-2">
            <span className={`px-2 py-1 text-xs rounded-full ${statusColors[meeting.status]}`}>
              {statusLabels[meeting.status] || meeting.status}
            </span>
            <span className="text-sm text-gray-500">
              建立於 {new Date(meeting.createdAt).toLocaleString('zh-TW')}
            </span>
          </div>
        </div>
        <MeetingActions 
          meetingId={id} 
          status={meeting.status} 
          hasTranscript={!!meeting.transcript} 
        />
      </div>

      {/* Description */}
      {meeting.description && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-3">會議說明</h2>
          <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{meeting.description}</p>
        </div>
      )}

      {/* File Info */}
      {meeting.fileUrl && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-3">會議檔案</h2>
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
              <svg className="w-8 h-8 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
              </svg>
            </div>
            <div>
              <p className="font-medium">{meeting.fileType || '音訊檔案'}</p>
              <p className="text-sm text-gray-500">{meeting.fileUrl}</p>
            </div>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold mb-3">會議摘要</h2>
        {meeting.summary ? (
          <div className="space-y-6">
            <div className="prose dark:prose-invert max-w-none">
              <p className="whitespace-pre-wrap">{meeting.summary.content}</p>
            </div>

            {meeting.summary.participants && Array.isArray(meeting.summary.participants) && meeting.summary.participants.length > 0 && (
              <div>
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  參與者
                </h3>
                <div className="flex flex-wrap gap-2">
                  {meeting.summary.participants.map((participant: string, index: number) => (
                    <span key={index} className="px-3 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm">
                      {participant}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {meeting.summary.topics && meeting.summary.topics.length > 0 && (
              <div>
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                  </svg>
                  討論主題
                </h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600 dark:text-gray-300">
                  {meeting.summary.topics.map((topic, index) => (
                    <li key={index}>{topic}</li>
                  ))}
                </ul>
              </div>
            )}

            {meeting.summary.decisions && meeting.summary.decisions.length > 0 && (
              <div>
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  決議事項
                </h3>
                <ul className="list-disc list-inside space-y-1 text-gray-600 dark:text-gray-300">
                  {meeting.summary.decisions.map((decision, index) => (
                    <li key={index}>{decision}</li>
                  ))}
                </ul>
              </div>
            )}

            {meeting.summary.actionItems && typeof meeting.summary.actionItems === 'object' && Array.isArray(meeting.summary.actionItems) && (meeting.summary.actionItems as any[]).length > 0 && (
              <div>
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                  </svg>
                  行動項目
                </h3>
                <div className="space-y-2">
                  {(meeting.summary.actionItems as any[]).map((item: any, index: number) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <div className="flex-1">
                        <p className="text-gray-900 dark:text-gray-100">{item.action}</p>
                        <div className="flex gap-4 mt-1 text-xs text-gray-500">
                          {item.assignee && <span>負責人：{item.assignee}</span>}
                          {item.deadline && <span>期限：{item.deadline}</span>}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {meeting.summary.keyQuotes && Array.isArray(meeting.summary.keyQuotes) && meeting.summary.keyQuotes.length > 0 && (
              <div>
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                  </svg>
                  重要引言
                </h3>
                <div className="space-y-2">
                  {meeting.summary.keyQuotes.map((quote: string, index: number) => (
                    <blockquote key={index} className="border-l-4 border-blue-500 pl-4 py-2 italic text-gray-600 dark:text-gray-300 bg-gray-50 dark:bg-gray-700/50 rounded-r">
                      "{quote}"
                    </blockquote>
                  ))}
                </div>
              </div>
            )}

            {meeting.summary.nextSteps && Array.isArray(meeting.summary.nextSteps) && meeting.summary.nextSteps.length > 0 && (
              <div>
                <h3 className="font-medium mb-2 flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                  後續步驟
                </h3>
                <ol className="list-decimal list-inside space-y-1 text-gray-600 dark:text-gray-300">
                  {meeting.summary.nextSteps.map((step: string, index: number) => (
                    <li key={index}>{step}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">尚未生成摘要</p>
            {meeting.status === 'PENDING' && (
              <p className="text-sm text-gray-400">上傳檔案後將自動生成摘要</p>
            )}
          </div>
        )}
      </div>

      {/* Tasks */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
          <h2 className="text-lg font-semibold">相關任務 ({meeting.tasks.length})</h2>
          <Link
            href={`/dashboard/tasks/new?meetingId=${id}`}
            className="text-sm text-blue-600 hover:underline"
          >
            + 新增任務
          </Link>
        </div>
        {meeting.tasks.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            尚無相關任務
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {meeting.tasks.map((task) => (
              <Link
                key={task.id}
                href={`/dashboard/tasks/${task.id}`}
                className="block p-4 hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-medium flex items-center gap-2">
                      <span className={priorityColors[task.priority]}>●</span>
                      {task.title}
                    </div>
                    {task.description && (
                      <p className="text-sm text-gray-500 mt-1 line-clamp-2">{task.description}</p>
                    )}
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-400">
                      {task.dueDate && (
                        <span>到期：{new Date(task.dueDate).toLocaleDateString('zh-TW')}</span>
                      )}
                      {task.assignee && <span>負責人：{task.assignee.name || task.assignee.email}</span>}
                    </div>
                  </div>
                  <span className={`px-2 py-1 text-xs rounded-full ${taskStatusColors[task.status]}`}>
                    {task.status === 'TODO' ? '待辦' : task.status === 'IN_PROGRESS' ? '進行中' : '已完成'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
