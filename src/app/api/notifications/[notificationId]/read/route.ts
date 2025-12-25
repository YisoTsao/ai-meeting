import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { 
  unauthorizedResponse, 
  notFoundResponse,
  badRequestResponse,
} from '@/lib/api-utils'

interface RouteParams {
  params: Promise<{ notificationId: string }>
}

// PATCH /api/notifications/[notificationId]/read - Mark notification as read
export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    const { notificationId } = await params

    // Check if notification exists and belongs to user
    const notification = await prisma.notification.findFirst({
      where: {
        id: notificationId,
        userId: user.id,
      },
    })

    if (!notification) {
      return notFoundResponse('Notification')
    }

    // Mark as read
    const updatedNotification = await prisma.notification.update({
      where: { id: notificationId },
      data: { isRead: true },
    })

    return NextResponse.json(updatedNotification)
  } catch (error) {
    console.error('Mark notification read error:', error)
    return badRequestResponse('Failed to mark notification as read')
  }
}
