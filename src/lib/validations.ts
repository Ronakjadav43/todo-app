import * as z from 'zod'

// ─── Auth Schemas ───────────────────────────────────────────────────────────

export const SignupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').trim(),
  email: z.string().email('Please enter a valid email').trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[a-zA-Z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .trim(),
})

export const LoginSchema = z.object({
  email: z.string().email('Please enter a valid email').trim(),
  password: z.string().min(1, 'Password is required'),
})

// ─── Category Schemas ────────────────────────────────────────────────────────

export const CategorySchema = z.object({
  name: z.string().min(1, 'Name is required').max(50, 'Name too long').trim(),
  description: z.string().max(200, 'Description too long').trim().optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Invalid hex color').default('#6366f1'),
})

export const CategoryUpdateSchema = CategorySchema.partial()

// ─── Tag Schemas ─────────────────────────────────────────────────────────────

export const TagSchema = z.object({
  name: z.string().min(1, 'Name is required').max(30, 'Name too long').trim(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Invalid hex color').default('#8b5cf6'),
  categoryId: z.string().uuid('Invalid category ID').optional(),
})

export const TagUpdateSchema = TagSchema.partial()

// ─── Inferred Types ──────────────────────────────────────────────────────────

export type SignupInput = z.infer<typeof SignupSchema>
export type LoginInput = z.infer<typeof LoginSchema>
export type CategoryInput = z.infer<typeof CategorySchema>
export type TagInput = z.infer<typeof TagSchema>

// ─── API Response Types ───────────────────────────────────────────────────────

export type ApiSuccess<T> = {
  success: true
  data: T
  message?: string
}

export type ApiError = {
  success: false
  error: string
  details?: Record<string, string[]>
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError

export function successResponse<T>(data: T, message?: string): ApiSuccess<T> {
  return { success: true, data, message }
}

export function errorResponse(error: string, details?: Record<string, string[]>): ApiError {
  return { success: false, error, details }
}
