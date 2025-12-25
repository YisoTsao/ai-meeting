import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { createTaskSchema, paginationSchema } from '@/lib/validations'
import { 
  unauthorizedResponse, 
  validationErrorResponse,
  paginatedResponse,
  badRequestResponse,
} from '@/lib/api-utils'
import { TaskStatus, TaskPriority, Prisma } from '@prisma/client'

// GET /api/tasks - List all tasks (global view)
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

    const status = searchParams.get('status') as TaskStatus | null
    const assigneeId = searchParams.get('assigneeId')
    const priority = searchParams.get('priority') as TaskPriority | null
    const dueBefore = searchParams.get('dueBefore')

    const skip = (page - 1) * limit

    // Build where clause
    const where: Prisma.TaskWhereInput = {}
    if (status) where.status = status
    if (assigneeId) where.assigneeId = assigneeId
    if (priority) where.priority = priority
    if (dueBefore) where.dueDate = { lte: new Date(dueBefore) }

    // Get tasks with pagination
    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        skip,
        take: limit,
        orderBy: [
          { dueDate: 'asc' },
          { priority: 'desc' },
          { createdAt: 'desc' },
        ],
        include: {
          assignee: {
            select: {
              id: true,
              name: true,
              email: true,
              image: true,
            },
          },
          meeting: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      }),
      prisma.task.count({ where }),
    ])

    return paginatedResponse(tasks, total, page, limit)
  } catch (error) {
    console.error('List tasks error:', error)
    return badRequestResponse('Failed to list tasks')
  }
}

// POST /api/tasks - Create a task manually
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    const body = await request.json()
    
    // Validate input
    const result = createTaskSchema.safeParse(body)
    if (!result.success) {
      return validationErrorResponse(result.error)
    }

    const { meetingId, title, description, assigneeId, dueDate, priority } = result.data

    // Check if meeting exists
    const meeting = await prisma.meeting.findUnique({
      where: { id: meetingId },
    })

    if (!meeting) {
      return badRequestResponse('Meeting not found')
    }

    // Create task
    const task = await prisma.task.create({
      data: {
        meetingId,
        title,
        description,
        assigneeId,
        dueDate: dueDate ? new Date(dueDate) : null,
        priority: priority || 'MEDIUM',
      },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
          },
        },
      },
    })

    // Create notification if assigned
    if (assigneeId) {
      await prisma.notification.create({
        data: {
          userId: assigneeId,
          type: 'TASK_ASSIGNED',
          title: '新任務指派',
          message: `您被指派了新任務：「${title}」`,
          referenceId: task.id,
          referenceType: 'TASK',
        },
      })
    }

    return NextResponse.json(task, { status: 201 })
  } catch (error) {
    console.error('Create task error:', error)
    return badRequestResponse('Failed to create task')
  }
}
