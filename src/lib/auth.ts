import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { cookies } from 'next/headers'
import { prisma } from './db'
import { auth } from './auth.config'
import type { User } from '@prisma/client'

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret'
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'

// ==================== Password ====================

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function comparePassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

// Alias for backward compatibility
export const verifyPassword = comparePassword

// ==================== JWT ====================

export interface JWTPayload {
  userId: string
  email: string
  role: string
}

export function generateToken(payload: JWTPayload): string {
  // JWT expiresIn 支援 '7d', '1h' 等字串格式
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] })
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload
  } catch {
    return null
  }
}

// ==================== Auth Helpers ====================

type SafeUser = Omit<User, 'passwordHash'> & { passwordHash?: string }

/**
 * 取得當前使用者 - 同時支援 NextAuth Session 和 JWT Token
 */
export async function getCurrentUser(): Promise<SafeUser | null> {
  // 優先檢查 NextAuth Session
  const session = await auth()
  if (session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        image: true,
        emailVerified: true,
        jobTitle: true,
        priority: true,
        createdAt: true,
        updatedAt: true,
      },
    })
    return user
  }

  // 如果沒有 NextAuth Session，檢查 JWT Token
  const cookieStore = await cookies()
  const token = cookieStore.get('token')?.value

  if (!token) {
    return null
  }

  const payload = verifyToken(token)
  if (!payload) {
    return null
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      image: true,
      emailVerified: true,
      jobTitle: true,
      priority: true,
      createdAt: true,
      updatedAt: true,
    },
  })

  return user
}

export async function requireAuth(): Promise<SafeUser> {
  const user = await getCurrentUser()
  if (!user) {
    throw new Error('Unauthorized')
  }
  return user
}

// ==================== Response Helpers ====================

export function unauthorizedResponse() {
  return Response.json(
    {
      error: {
        code: 'UNAUTHORIZED',
        message: 'Authentication required',
      },
    },
    { status: 401 }
  )
}

export function forbiddenResponse() {
  return Response.json(
    {
      error: {
        code: 'FORBIDDEN',
        message: 'You do not have permission to perform this action',
      },
    },
    { status: 403 }
  )
}
