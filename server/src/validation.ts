import { z } from 'zod';

export const priorities = ['Low', 'Medium', 'High', 'Critical'] as const;
export const statuses = ['Open', 'In Progress', 'Resolved'] as const;
export const id = z
  .string()
  .regex(/^[\da-fA-F]{24}$/)
  .toLowerCase();
export const version = z
  .string()
  .regex(/^(0|[1-9]\d*)$/)
  .transform(Number)
  .refine(Number.isSafeInteger);

// BSON stores UTF-8. Reject unpaired surrogate code units before the driver can replace them.
const text = (max: number) =>
  z
    .string()
    .trim()
    .refine((value) => value.length <= max)
    .refine((value) => !/[\uD800-\uDFFF]/u.test(value));
const label = (max: number) =>
  text(max)
    .nullable()
    .transform((value) => value || null);
const fields = {
  title: text(120).refine(Boolean),
  description: text(2000).refine(Boolean),
  departmentId: id,
  priority: z.enum(priorities),
  status: z.enum(statuses),
  assignedTo: label(80),
  location: label(120),
};

export const editable = z.strictObject(fields);
export const fieldName = editable.keyof();
export const createBody = editable.extend({
  status: fields.status.default('Open'),
  assignedTo: fields.assignedTo.default(null),
  location: fields.location.default(null),
});
export const patchBody = editable.partial().refine((value) => Object.keys(value).length > 0);
export type Editable = z.infer<typeof editable>;

const pageNumber = (max: number) =>
  z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform(Number)
    .pipe(z.number().max(max));
export const listQuery = z.strictObject({
  q: text(100)
    .refine((value) => !value.includes('\0'))
    .optional(),
  departmentId: id.optional(),
  priority: fields.priority.optional(),
  status: fields.status.optional(),
  page: pageNumber(10000).default(1),
  limit: pageNumber(50).default(20),
});
export type ListQuery = z.infer<typeof listQuery>;

export const activityEntry = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('Created'), timestamp: z.date() }),
  z
    .strictObject({
      action: z.literal('Updated'),
      field: fieldName,
      previousValue: z.string().nullable(),
      newValue: z.string().nullable(),
      timestamp: z.date(),
    })
    .refine(({ field, previousValue, newValue }) => {
      return (
        previousValue !== newValue &&
        [previousValue, newValue].every((value) => {
          const result = fields[field].safeParse(value);
          return result.success && result.data === value;
        })
      );
    }),
]);
export type Activity = z.infer<typeof activityEntry>;
