import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { updateTaskSchema } from '@/lib/validations'
import { 
  unauthorizedResponse, 
  notFoundResponse,
  validationErrorResponse,
  badRequestResponse,
} from '@/lib/api-utils'

interface RouteParams {
  params: Promise<{ taskId: string }>
}

// GET /api/tasks/[taskId] - Get task detail
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    const { taskId } = await params

    const task = await prisma.task.findUnique({
      where: { id: taskId },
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
    })

    if (!task) {
      return notFoundResponse('Task')
    }

    return NextResponse.json({ success: true, data: task })
  } catch (error) {
    console.error('Get task error:', error)
    return badRequestResponse('Failed to get task')
  }
}

// PATCH /api/tasks/[taskId] - Update task
export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    const { taskId } = await params

    // Check if task exists
    const existingTask = await prisma.task.findUnique({
      where: { id: taskId },
    })

    if (!existingTask) {
      return notFoundResponse('Task')
    }

    const body = await request.json()
    
    // Validate input
    const result = updateTaskSchema.safeParse(body)
    if (!result.success) {
      return validationErrorResponse(result.error)
    }

    const updateData = result.data

    // Prepare data for update
    const dataToUpdate: Record<string, unknown> = {}
    if (updateData.title !== undefined) dataToUpdate.title = updateData.title
    if (updateData.description !== undefined) dataToUpdate.description = updateData.description
    if (updateData.assigneeId !== undefined) dataToUpdate.assigneeId = updateData.assigneeId
    if (updateData.dueDate !== undefined) dataToUpdate.dueDate = updateData.dueDate ? new Date(updateData.dueDate) : null
    if (updateData.priority !== undefined) dataToUpdate.priority = updateData.priority
    if (updateData.status !== undefined) dataToUpdate.status = updateData.status

    const task = await prisma.task.update({
      where: { id: taskId },
      data: dataToUpdate,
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

    // Create notifications for relevant changes
    const notifications = []

    // Notification for new assignee
    if (updateData.assigneeId && updateData.assigneeId !== existingTask.assigneeId) {
      notifications.push({
        userId: updateData.assigneeId,
        type: 'TASK_ASSIGNED' as const,
        title: '新任務指派',
        message: `您被指派了任務：「${task.title}」`,
        referenceId: task.id,
        referenceType: 'TASK' as const,
      })
    }

    // Notification for status change
    if (updateData.status && updateData.status !== existingTask.status) {
      const statusMap = {
        TODO: '待辦',
        IN_PROGRESS: '進行中',
        DONE: '已完成',
      }
      
      if (existingTask.assigneeId) {
        notifications.push({
          userId: existingTask.assigneeId,
          type: 'TASK_STATUS_CHANGED' as const,
          title: '任務狀態更新',
          message: `任務「${task.title}」狀態已更新為「${statusMap[updateData.status]}」`,
          referenceId: task.id,
          referenceType: 'TASK' as const,
        })
      }
    }

    if (notifications.length > 0) {
      await prisma.notification.createMany({
        data: notifications,
      })
    }

    return NextResponse.json({ success: true, data: task })
  } catch (error) {
    console.error('Update task error:', error)
    return badRequestResponse('Failed to update task')
  }
}

// DELETE /api/tasks/[taskId] - Delete task
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    const { taskId } = await params

    // Check if task exists
    const existingTask = await prisma.task.findUnique({
      where: { id: taskId },
    })

    if (!existingTask) {
      return notFoundResponse('Task')
    }

    await prisma.task.delete({
      where: { id: taskId },
    })

    return new NextResponse(null, { status: 204 })
  } catch (error) {
    console.error('Delete task error:', error)
    return badRequestResponse('Failed to delete task')
  }
}
