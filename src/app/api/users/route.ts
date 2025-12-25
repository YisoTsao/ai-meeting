import { NextRequest } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { paginationSchema } from '@/lib/validations'
import { 
  unauthorizedResponse, 
  paginatedResponse,
  badRequestResponse,
} from '@/lib/api-utils'

// GET /api/users - List all users (for assignee selection)
export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    // Parse pagination params
    const searchParams = request.nextUrl.searchParams
    const paginationResult = paginationSchema.safeParse({
      page: searchParams.get('page'),
      limit: searchParams.get('limit'),
    })

    const { page, limit } = paginationResult.success 
      ? paginationResult.data 
      : { page: 1, limit: 20 }

    const skip = (page - 1) * limit

    // Get users with pagination
    const [users, total] = await Promise.all([
      prisma.user.findMany({
        skip,
        take: limit,
        orderBy: [
          { priority: 'desc' }, // 優先級高的排前面
          { name: 'asc' },
        ],
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          image: true,
          jobTitle: true,
          priority: true,
          createdAt: true,
        },
      }),
      prisma.user.count(),
    ])

    return paginatedResponse(users, total, page, limit)
  } catch (error) {
    console.error('List users error:', error)
    return badRequestResponse('Failed to list users')
  }
}
