import { z } from 'zod';

export const createEmployeeSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  email: z.email('Invalid email format'),
  position: z.string().min(1, 'Position is required').max(100, 'Position too long'),
});

export const updateEmployeeSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  email: z.email().optional(),
  position: z.string().min(1).max(100).optional(),
});

export const idParamSchema = z.object({
  id: z.string().regex(/^\d+$/, 'ID must be a number'),
});