import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { 
  unauthorizedResponse, 
  notFoundResponse,
  badRequestResponse,
} from '@/lib/api-utils'
import { z } from 'zod'

interface RouteParams {
  params: Promise<{ userId: string }>
}

const updateUserSchema = z.object({
  name: z.string().optional(),
  jobTitle: z.string().optional().nullable(),
  priority: z.number().int().min(0).optional(),
  image: z.string().url().optional().nullable(),
})

// GET /api/users/[userId] - Get user detail
export async function GET(request: Request, { params }: RouteParams) {
  try {
    const currentUser = await getCurrentUser()
    
    if (!currentUser) {
      return unauthorizedResponse()
    }

    const { userId } = await params

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        jobTitle: true,
        priority: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    if (!user) {
      return notFoundResponse('User')
    }

    return NextResponse.json({ success: true, data: user })
  } catch (error) {
    console.error('Get user error:', error)
    return badRequestResponse('Failed to get user')
  }
}

// PATCH /api/users/[userId] - Update user
export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const currentUser = await getCurrentUser()
    
    if (!currentUser) {
      return unauthorizedResponse()
    }

    const { userId } = await params

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!existingUser) {
      return notFoundResponse('User')
    }

    const body = await request.json()
    
    // Validate input
    const result = updateUserSchema.safeParse(body)
    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.errors },
        { status: 400 }
      )
    }

    const updateData = result.data

    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        image: true,
        jobTitle: true,
        priority: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json({ success: true, data: user })
  } catch (error) {
    console.error('Update user error:', error)
    return badRequestResponse('Failed to update user')
  }
}

// DELETE /api/users/[userId] - Delete user
export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const currentUser = await getCurrentUser()
    
    if (!currentUser) {
      return unauthorizedResponse()
    }

    const { userId } = await params

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id: userId },
    })

    if (!existingUser) {
      return notFoundResponse('User')
    }

    // Don't allow user to delete themselves
    if (currentUser.id === userId) {
      return NextResponse.json(
        { success: false, error: '無法刪除自己的帳號' },
        { status: 400 }
      )
    }

    await prisma.user.delete({
      where: { id: userId },
    })

    return NextResponse.json({ success: true, message: '使用者已刪除' })
  } catch (error) {
    console.error('Delete user error:', error)
    return badRequestResponse('Failed to delete user')
  }
}
