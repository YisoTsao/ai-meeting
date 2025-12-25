import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { 
  unauthorizedResponse, 
  notFoundResponse,
  badRequestResponse,
} from '@/lib/api-utils'

interface RouteParams {
  params: Promise<{ meetingId: string }>
}

// GET /api/meetings/[meetingId]/tasks - List tasks by meeting
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    const { meetingId } = await params

    // Check if meeting exists
    const meeting = await prisma.meeting.findUnique({
      where: { id: meetingId },
    })

    if (!meeting) {
      return notFoundResponse('Meeting')
    }

    const tasks = await prisma.task.findMany({
      where: { meetingId },
      orderBy: [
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
      },
    })

    return NextResponse.json(tasks)
  } catch (error) {
    console.error('List meeting tasks error:', error)
    return badRequestResponse('Failed to list tasks')
  }
}
