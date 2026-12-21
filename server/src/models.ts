import { Schema, model } from 'mongoose';
import { fieldName, priorities, statuses, activityEntry } from './validation.js';

const requiredText = (maxlength: number) =>
  ({ type: String, required: true, trim: true, maxlength }) as const;
const label = (maxlength: number) =>
  ({ type: String, default: null, trim: true, minlength: 1, maxlength }) as const;
const timestamps = {
  createdAt: { type: Date, required: true, immutable: true },
  updatedAt: { type: Date, required: true },
} as const;
const options = {
  strict: 'throw',
  bufferCommands: false,
  autoCreate: false,
  autoIndex: false,
} as const;

const department = new Schema(
  {
    name: { ...requiredText(60), unique: true },
    description: requiredText(300),
    ...timestamps,
  },
  { ...options, versionKey: false },
);

const activity = new Schema(
  {
    action: { type: String, required: true, enum: ['Created', 'Updated'] },
    timestamp: { type: Date, required: true },
    field: { type: String, enum: fieldName.options },
    previousValue: String,
    newValue: String,
  },
  { _id: false, strict: 'throw' },
);

activity.pre('validate', function () {
  activityEntry.parse(this.toObject());
});

const incident = new Schema(
  {
    title: requiredText(120),
    description: requiredText(2000),
    departmentId: { type: Schema.Types.ObjectId, ref: 'Department', required: true },
    priority: { type: String, required: true, enum: priorities },
    status: { type: String, required: true, enum: statuses, default: 'Open' },
    assignedTo: label(80),
    location: label(120),
    ...timestamps,
    resolvedAt: { type: Date, default: null },
    activityHistory: {
      type: [activity],
      required: true,
      validate: (items: unknown[]) => items.length >= 1 && items.length <= 100,
    },
  },
  options,
);

incident.index({ createdAt: -1, _id: -1 });
export const Department = model('Department', department);
export const Incident = model('Incident', incident);
