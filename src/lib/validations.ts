import { z } from 'zod'

// ==================== Auth Schemas ====================

export const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(1, 'Name is required'),
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
})

// ==================== User Schemas ====================

export const updateUserSchema = z.object({
  name: z.string().min(1).optional(),
  image: z.string().url().optional().nullable(),
})

// ==================== Meeting Schemas ====================

export const createMeetingSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
})

export const updateMeetingSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  transcript: z.string().optional(),
})

// ==================== Summary Schemas ====================

export const updateSummarySchema = z.object({
  content: z.string().optional(),
  decisions: z.array(z.string()).optional(),
  topics: z.array(z.string()).optional(),
})

// ==================== Task Schemas ====================

export const createTaskSchema = z.object({
  meetingId: z.string().uuid('Invalid meeting ID'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  assigneeId: z.string().uuid().optional().nullable(),
  dueDate: z.string().datetime().optional().nullable(),
  priority: z.enum(['HIGH', 'MEDIUM', 'LOW']).optional(),
})

export const updateTaskSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  assigneeId: z.string().uuid().optional().nullable(),
  dueDate: z.string().datetime().optional().nullable(),
  priority: z.enum(['HIGH', 'MEDIUM', 'LOW']).optional(),
  status: z.enum(['TODO', 'IN_PROGRESS', 'DONE']).optional(),
})

// ==================== Pagination Schema ====================

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
})

// ==================== Type Exports ====================

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
export type CreateMeetingInput = z.infer<typeof createMeetingSchema>
export type UpdateMeetingInput = z.infer<typeof updateMeetingSchema>
export type UpdateSummaryInput = z.infer<typeof updateSummarySchema>
export type CreateTaskInput = z.infer<typeof createTaskSchema>
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>
export type PaginationInput = z.infer<typeof paginationSchema>
