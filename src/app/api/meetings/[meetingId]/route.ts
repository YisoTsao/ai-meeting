import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { updateMeetingSchema } from '@/lib/validations'
import { 
  unauthorizedResponse, 
  notFoundResponse,
  validationErrorResponse,
  badRequestResponse,
} from '@/lib/api-utils'

interface RouteParams {
  params: Promise<{ meetingId: string }>
}

// GET /api/meetings/[meetingId] - Get meeting detail
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    const { meetingId } = await params

    const meeting = await prisma.meeting.findUnique({
      where: { id: meetingId },
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            image: true,
          },
        },
        summary: true,
        _count: {
          select: { tasks: true },
        },
      },
    })

    if (!meeting) {
      return notFoundResponse('Meeting')
    }

    // Transform response
    const response = {
      id: meeting.id,
      title: meeting.title,
      description: meeting.description,
      transcript: meeting.transcript,
      fileUrl: meeting.fileUrl,
      fileType: meeting.fileType,
      status: meeting.status,
      createdById: meeting.createdById,
      createdAt: meeting.createdAt,
      updatedAt: meeting.updatedAt,
      createdBy: meeting.createdBy,
      summary: meeting.summary,
      taskCount: meeting._count.tasks,
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Get meeting error:', error)
    return badRequestResponse('Failed to get meeting')
  }
}

// PATCH /api/meetings/[meetingId] - Update meeting
export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    const { meetingId } = await params

    // Check if meeting exists
    const existingMeeting = await prisma.meeting.findUnique({
      where: { id: meetingId },
    })

    if (!existingMeeting) {
      return notFoundResponse('Meeting')
    }

    const body = await request.json()
    
    // Validate input
    const result = updateMeetingSchema.safeParse(body)
    if (!result.success) {
      return validationErrorResponse(result.error)
    }

    const updateData = result.data

    // If transcript is provided, set status to COMPLETED
    const dataToUpdate = {
      ...updateData,
      ...(updateData.transcript && { status: 'COMPLETED' as const }),
    }

    const meeting = await prisma.meeting.update({
      where: { id: meetingId },
      data: dataToUpdate,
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

    return NextResponse.json(meeting)
  } catch (error) {
    console.error('Update meeting error:', error)
    return badRequestResponse('Failed to update meeting')
  }
}

// DELETE /api/meetings/[meetingId] - Delete meeting
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    const { meetingId } = await params

    // Check if meeting exists
    const existingMeeting = await prisma.meeting.findUnique({
      where: { id: meetingId },
    })

    if (!existingMeeting) {
      return notFoundResponse('Meeting')
    }

    // Delete meeting (cascade will delete summary and tasks)
    await prisma.meeting.delete({
      where: { id: meetingId },
    })

    return new NextResponse(null, { status: 204 })
  } catch (error) {
    console.error('Delete meeting error:', error)
    return badRequestResponse('Failed to delete meeting')
  }
}
