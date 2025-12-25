import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { 
  unauthorizedResponse, 
  successResponse,
  badRequestResponse,
} from '@/lib/api-utils'

// POST /api/notifications/read-all - Mark all notifications as read
export async function POST() {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    // Mark all user's notifications as read
    await prisma.notification.updateMany({
      where: {
        userId: user.id,
        isRead: false,
      },
      data: { isRead: true },
    })

    return successResponse('All notifications marked as read')
  } catch (error) {
    console.error('Mark all notifications read error:', error)
    return badRequestResponse('Failed to mark all notifications as read')
  }
}
