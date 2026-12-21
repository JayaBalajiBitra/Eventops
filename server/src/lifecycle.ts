import { activityEntry, editable, fieldName, type Editable } from './validation.js';

export function planEdit(
  current: Editable,
  resolvedAt: Date | null,
  patch: Partial<Editable>,
  timestamp: Date,
) {
  const next = editable.parse({ ...current, ...patch });
  const changes = fieldName.options.filter((field) => current[field] !== next[field]);
  if (!changes.length) return null;

  const history = changes.map((field) =>
    activityEntry.parse({
      action: 'Updated',
      field,
      previousValue: current[field],
      newValue: next[field],
      timestamp,
    }),
  );
  return {
    changes: Object.fromEntries(changes.map((field) => [field, next[field]])),
    history,
    resolvedAt:
      next.status !== 'Resolved' ? null : current.status === 'Resolved' ? resolvedAt : timestamp,
    updatedAt: timestamp,
  };
}
