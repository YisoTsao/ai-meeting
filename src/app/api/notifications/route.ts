import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { paginationSchema } from '@/lib/validations'
import { 
  unauthorizedResponse, 
  paginatedResponse,
  badRequestResponse,
} from '@/lib/api-utils'

// GET /api/notifications - List user notifications
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    // Parse query params
    const searchParams = request.nextUrl.searchParams
    const paginationResult = paginationSchema.safeParse({
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
    })

    const { page, limit } = paginationResult.success 
      ? paginationResult.data 
      : { page: 1, limit: 20 }

    const unreadOnly = searchParams.get('unreadOnly') === 'true'

    const skip = (page - 1) * limit

    // Build where clause
    const where = {
      userId: user.id,
      ...(unreadOnly && { isRead: false }),
    }

    // Get notifications with pagination and unread count
    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({
        where: { userId: user.id, isRead: false },
      }),
    ])

    // Custom response with unreadCount
    return NextResponse.json({
      data: notifications,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
      unreadCount,
    })
  } catch (error) {
    console.error('List notifications error:', error)
    return badRequestResponse('Failed to list notifications')
  }
}
