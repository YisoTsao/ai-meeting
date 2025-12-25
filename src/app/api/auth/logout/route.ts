import { NextResponse } from 'next/server'
import { successResponse } from '@/lib/api-utils'

export async function POST() {
  const response = successResponse('Logged out successfully')
  
  // Clear the token cookie
  response.cookies.set('token', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/',
  })

  return response
}
