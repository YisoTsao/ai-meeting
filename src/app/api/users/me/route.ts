import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUser } from '@/lib/auth'
import { updateUserSchema } from '@/lib/validations'
import { 
  unauthorizedResponse, 
  validationErrorResponse,
  badRequestResponse,
} from '@/lib/api-utils'

// GET /api/users/me - Get current user profile
export async function GET() {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    return NextResponse.json(user)
  } catch (error) {
    console.error('Get current user error:', error)
    return unauthorizedResponse()
  }
}

// PATCH /api/users/me - Update current user profile
export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return unauthorizedResponse()
    }

    const body = await request.json()
    
    // Validate input
    const result = updateUserSchema.safeParse(body)
    if (!result.success) {
      return validationErrorResponse(result.error)
    }

    const updateData = result.data

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        image: true,
        createdAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json(updatedUser)
  } catch (error) {
    console.error('Update user error:', error)
    return badRequestResponse('Failed to update user')
  }
}
