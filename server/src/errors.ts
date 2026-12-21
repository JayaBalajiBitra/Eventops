import type { ErrorRequestHandler } from 'express';
import mongoose from 'mongoose';
import type { z } from 'zod';

const errors = {
  INVALID_REQUEST: [400, 'Invalid request. Check the supplied values.'],
  FORBIDDEN_ORIGIN: [403, 'Host or origin not allowed.'],
  NOT_FOUND: [404, 'Resource not found.'],
  VERSION_CONFLICT: [409, 'This incident changed. Reload it before saving or deleting.'],
  PAYLOAD_TOO_LARGE: [413, 'Request exceeds 32 KiB.'],
  UNSUPPORTED_MEDIA_TYPE: [415, 'Use application/json.'],
  INTERNAL_ERROR: [500, 'An unexpected error occurred.'],
  DATABASE_UNAVAILABLE: [503, 'Database unavailable. Try again shortly.'],
} as const;

export class ApiError extends Error {
  constructor(
    readonly code: keyof typeof errors,
    readonly fields?: Record<string, string>,
  ) {
    super(errors[code][1]);
  }
}

const hints: Record<string, string> = {
  title: 'Enter a title of 1–120 characters.',
  description: 'Enter a description of 1–2000 characters.',
  priority: 'Select a priority.',
  status: 'Select a status.',
  departmentId: 'Select an existing department.',
  assignedTo: 'Enter up to 80 characters.',
  location: 'Enter up to 120 characters.',
};

export function validated<T>(schema: z.ZodType<T>, input: unknown): T {
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0];
    if (typeof field === 'string' && Object.hasOwn(hints, field)) {
      fields[field] = hints[field] ?? 'Check this value.';
    }
  }
  throw new ApiError('INVALID_REQUEST', Object.keys(fields).length ? fields : undefined);
}

function classify(error: unknown): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof Error) {
    if ('type' in error) {
      switch (error.type) {
        case 'entity.too.large':
          return new ApiError('PAYLOAD_TOO_LARGE');
        case 'charset.unsupported':
        case 'encoding.unsupported':
          return new ApiError('UNSUPPORTED_MEDIA_TYPE');
        case 'request.aborted':
        case 'request.size.invalid':
        case 'entity.parse.failed':
          return new ApiError('INVALID_REQUEST');
      }
    }
    if (error instanceof URIError) return new ApiError('INVALID_REQUEST');
    if (error instanceof mongoose.mongo.MongoError || mongoose.connection.readyState !== 1) {
      return new ApiError('DATABASE_UNAVAILABLE');
    }
  }
  return new ApiError('INTERNAL_ERROR');
}

export const handleError: ErrorRequestHandler = (cause: unknown, req, res, next) => {
  if (res.headersSent) return next(cause);
  const { code, message, fields } = classify(cause);
  const [status] = errors[code];
  if (process.env.NODE_ENV !== 'test') console.warn(req.method, status, code);
  res.status(status).json({ error: { code, message, fields } });
};
