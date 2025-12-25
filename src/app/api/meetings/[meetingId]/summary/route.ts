import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { updateSummarySchema } from '@/lib/validations'
import { 
  unauthorizedResponse, 
  notFoundResponse,
  validationErrorResponse,
  badRequestResponse,
  processingResponse,
} from '@/lib/api-utils'

interface RouteParams {
  params: Promise<{ meetingId: string }>
}

// POST /api/meetings/[meetingId]/summary - Generate AI summary
export async function POST(request: Request, { params }: RouteParams) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    const { meetingId } = await params

    // Check if meeting exists and has transcript
    const meeting = await prisma.meeting.findUnique({
      where: { id: meetingId },
      select: { id: true, transcript: true, status: true },
    })

    if (!meeting) {
      return notFoundResponse('Meeting')
    }

    if (!meeting.transcript) {
      return badRequestResponse('Meeting has no transcript to summarize')
    }

    // Update meeting status to processing
    await prisma.meeting.update({
      where: { id: meetingId },
      data: { status: 'PROCESSING' },
    })

    // TODO: Trigger actual AI processing here
    // For now, we'll create a placeholder summary
    // In production, this would be an async job

    // Simulate AI summary generation
    const aiSummary = generateMockSummary(meeting.transcript)

    // Create or update summary
    const summary = await prisma.summary.upsert({
      where: { meetingId },
      create: {
        meetingId,
        content: aiSummary.content,
        decisions: aiSummary.decisions,
        topics: aiSummary.topics,
      },
      update: {
        content: aiSummary.content,
        decisions: aiSummary.decisions,
        topics: aiSummary.topics,
      },
    })

    // Update meeting status to completed
    await prisma.meeting.update({
      where: { id: meetingId },
      data: { status: 'COMPLETED' },
    })

    // Create notification for meeting creator
    await prisma.notification.create({
      data: {
        userId: user.id,
        type: 'MEETING_SUMMARY_READY',
        title: '會議摘要已準備好',
        message: `會議摘要已生成完成`,
        referenceId: meetingId,
        referenceType: 'MEETING',
      },
    })

    return processingResponse('COMPLETED', 'Summary generated successfully')
  } catch (error) {
    console.error('Generate summary error:', error)
    return badRequestResponse('Failed to generate summary')
  }
}

// GET /api/meetings/[meetingId]/summary - Get meeting summary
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

    const summary = await prisma.summary.findUnique({
      where: { meetingId },
    })

    if (!summary) {
      return notFoundResponse('Summary')
    }

    return NextResponse.json(summary)
  } catch (error) {
    console.error('Get summary error:', error)
    return badRequestResponse('Failed to get summary')
  }
}

// PATCH /api/meetings/[meetingId]/summary - Update summary
export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    const { meetingId } = await params

    // Check if summary exists
    const existingSummary = await prisma.summary.findUnique({
      where: { meetingId },
    })

    if (!existingSummary) {
      return notFoundResponse('Summary')
    }

    const body = await request.json()
    
    // Validate input
    const result = updateSummarySchema.safeParse(body)
    if (!result.success) {
      return validationErrorResponse(result.error)
    }

    const updateData = result.data

    const summary = await prisma.summary.update({
      where: { meetingId },
      data: updateData,
    })

    return NextResponse.json(summary)
  } catch (error) {
    console.error('Update summary error:', error)
    return badRequestResponse('Failed to update summary')
  }
}

// Mock function for AI summary generation
// In production, replace with actual LLM API call
function generateMockSummary(transcript: string) {
  return {
    content: `會議摘要：\n\n本次會議討論了多項重要議題。根據逐字稿內容，參與者就主要工作項目進行了深入討論。\n\n主要重點：\n- 討論了當前專案進度\n- 確認了下一步行動方案\n- 分配了相關工作任務`,
    decisions: [
      '確認專案時程表',
      '分配團隊成員任務',
      '決定下次會議日期',
    ],
    topics: [
      '專案進度回顧',
      '工作分配討論',
      '時程規劃',
    ],
  }
}
