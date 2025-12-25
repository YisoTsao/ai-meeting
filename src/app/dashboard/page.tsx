import Link from 'next/link'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'

export default async function DashboardPage() {
  const user = await getCurrentUser()

  if (!user) {
    return null
  }

  // Fetch dashboard stats
  const [meetingCount, taskStats, recentMeetings, upcomingTasks] = await Promise.all([
    prisma.meeting.count(),
    prisma.task.groupBy({
      by: ['status'],
      _count: true,
    }),
    prisma.meeting.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true,
      },
    }),
    prisma.task.findMany({
      where: {
        status: { not: 'DONE' },
        dueDate: { not: null },
      },
      take: 5,
      orderBy: { dueDate: 'asc' },
      select: {
        id: true,
        title: true,
        status: true,
        priority: true,
        dueDate: true,
      },
    }),
  ])

  const taskCountByStatus = taskStats.reduce((acc, item) => {
    acc[item.status] = item._count
    return acc
  }, {} as Record<string, number>)

  const statusColors = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    PROCESSING: 'bg-blue-100 text-blue-800',
    COMPLETED: 'bg-green-100 text-green-800',
    FAILED: 'bg-red-100 text-red-800',
  }

  const priorityColors = {
    HIGH: 'text-red-600',
    MEDIUM: 'text-yellow-600',
    LOW: 'text-gray-600',
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">歡迎回來，{user.name}！</h1>
        <p className="text-gray-600 dark:text-gray-400">這是您的會議與任務概覽</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="text-sm text-gray-500 dark:text-gray-400">總會議數</div>
          <div className="text-3xl font-bold">{meetingCount}</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="text-sm text-gray-500 dark:text-gray-400">待辦任務</div>
          <div className="text-3xl font-bold text-yellow-600">{taskCountByStatus['TODO'] || 0}</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="text-sm text-gray-500 dark:text-gray-400">進行中</div>
          <div className="text-3xl font-bold text-blue-600">{taskCountByStatus['IN_PROGRESS'] || 0}</div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="text-sm text-gray-500 dark:text-gray-400">已完成</div>
          <div className="text-3xl font-bold text-green-600">{taskCountByStatus['DONE'] || 0}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Meetings */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <h2 className="text-lg font-semibold">最近會議</h2>
            <Link href="/dashboard/meetings" className="text-sm text-blue-600 hover:underline">
              查看全部
            </Link>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {recentMeetings.length === 0 ? (
              <div className="p-4 text-center text-gray-500">尚無會議</div>
            ) : (
              recentMeetings.map((meeting) => (
                <Link
                  key={meeting.id}
                  href={`/dashboard/meetings/${meeting.id}`}
                  className="block p-4 hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium">{meeting.title}</div>
                      <div className="text-sm text-gray-500">
                        {new Date(meeting.createdAt).toLocaleDateString('zh-TW')}
                      </div>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${statusColors[meeting.status]}`}>
                      {meeting.status}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Upcoming Tasks */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
          <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <h2 className="text-lg font-semibold">即將到期任務</h2>
            <Link href="/dashboard/tasks" className="text-sm text-blue-600 hover:underline">
              查看全部
            </Link>
          </div>
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {upcomingTasks.length === 0 ? (
              <div className="p-4 text-center text-gray-500">尚無即將到期任務</div>
            ) : (
              upcomingTasks.map((task) => (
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
                      <div className="text-sm text-gray-500">
                        到期：{task.dueDate ? new Date(task.dueDate).toLocaleDateString('zh-TW') : '-'}
                      </div>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      task.status === 'TODO' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {task.status === 'TODO' ? '待辦' : '進行中'}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-4">
        <Link
          href="/dashboard/meetings/new"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          + 建立新會議
        </Link>
        <Link
          href="/dashboard/tasks/new"
          className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition"
        >
          + 建立新任務
        </Link>
      </div>
    </div>
  )
}
