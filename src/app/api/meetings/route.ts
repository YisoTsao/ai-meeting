import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { createMeetingSchema, paginationSchema } from '@/lib/validations'
import { 
  unauthorizedResponse, 
  validationErrorResponse,
  paginatedResponse,
  badRequestResponse,
} from '@/lib/api-utils'
import { MeetingStatus } from '@prisma/client'

// GET /api/meetings - List all meetings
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

    const status = searchParams.get('status') as MeetingStatus | null

    const skip = (page - 1) * limit

    // Build where clause
    const where = status ? { status } : {}

    // Get meetings with pagination
    const [meetings, total] = await Promise.all([
      prisma.meeting.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          description: true,
          status: true,
          fileType: true,
          createdById: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.meeting.count({ where }),
    ])

    return paginatedResponse(meetings, total, page, limit)
  } catch (error) {
    console.error('List meetings error:', error)
    return badRequestResponse('Failed to list meetings')
  }
}

// POST /api/meetings - Create a meeting
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    const body = await request.json()
    
    // Validate input
    const result = createMeetingSchema.safeParse(body)
    if (!result.success) {
      return validationErrorResponse(result.error)
    }

    const { title, description } = result.data

    // Create meeting
    const meeting = await prisma.meeting.create({
      data: {
        title,
        description,
        createdById: user.id,
      },
      select: {
        id: true,
        title: true,
        description: true,
        status: true,
        fileType: true,
        createdById: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json(meeting, { status: 201 })
  } catch (error) {
    console.error('Create meeting error:', error)
    return badRequestResponse('Failed to create meeting')
  }
}
