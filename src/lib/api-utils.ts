import { NextResponse } from 'next/server'
import { ZodError } from 'zod'

// ==================== Error Response ====================

export interface ErrorResponseBody {
  error: {
    code: string
    message: string
    details?: Record<string, unknown>
  }
}

export function errorResponse(
  code: string,
  message: string,
  status: number,
  details?: Record<string, unknown>
): NextResponse<ErrorResponseBody> {
  return NextResponse.json(
    {
      error: {
        code,
        message,
        ...(details && { details }),
      },
    },
    { status }
  )
}

export function badRequestResponse(message: string, details?: Record<string, unknown>) {
  return errorResponse('BAD_REQUEST', message, 400, details)
}

export function unauthorizedResponse(message = 'Authentication required') {
  return errorResponse('UNAUTHORIZED', message, 401)
}

export function forbiddenResponse(message = 'Permission denied') {
  return errorResponse('FORBIDDEN', message, 403)
}

export function notFoundResponse(resource = 'Resource') {
  return errorResponse('NOT_FOUND', `${resource} not found`, 404)
}

export function conflictResponse(message: string) {
  return errorResponse('CONFLICT', message, 409)
}

export function validationErrorResponse(error: ZodError) {
  const details = error.errors.reduce((acc, err) => {
    const path = err.path.join('.')
    acc[path] = err.message
    return acc
  }, {} as Record<string, string>)

  return errorResponse('VALIDATION_ERROR', 'Validation failed', 400, details)
}

// ==================== Success Response ====================

export interface SuccessResponseBody {
  success: true
  message: string
}

export function successResponse(message: string): NextResponse<SuccessResponseBody> {
  return NextResponse.json({ success: true, message })
}

// ==================== Pagination ====================

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface PaginatedResponse<T> {
  success: true
  data: T[]
  meta: PaginationMeta
}

export function paginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number
): NextResponse<PaginatedResponse<T>> {
  return NextResponse.json({
    success: true,
    data,
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  })
}

// ==================== Processing Response ====================

export interface ProcessingResponseBody {
  status: string
  message: string
}

export function processingResponse(
  status: string,
  message: string
): NextResponse<ProcessingResponseBody> {
  return NextResponse.json({ status, message }, { status: 202 })
}
