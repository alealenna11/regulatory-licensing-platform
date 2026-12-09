
import mongoose, { Schema, Document, Types } from 'mongoose';

export type AuditAction =
  | 'APPLICATION_CREATED'
  | 'APPLICATION_STATUS_CHANGED'
  | 'APPLICATION_SECTION_REVIEWED'
  | 'APPLICATION_RESUBMITTED';

export interface IAuditLog extends Document {
  application: Types.ObjectId;
  performedBy: Types.ObjectId;
  performedByRole: 'OPERATOR' | 'OFFICER' | 'ADMIN';
  action: AuditAction;
  previousStatus?: string;
  newStatus?: string;
  details?: Record<string, unknown>;
  performedAt: Date;
}

const auditLogSchema = new Schema<IAuditLog>(
  {
    application: {
      type: Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true,
    },

    performedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    performedByRole: {
      type: String,
      enum: ['OPERATOR', 'OFFICER', 'ADMIN'],
      required: true,
    },

    action: {
      type: String,
      enum: [
        'APPLICATION_CREATED',
        'APPLICATION_STATUS_CHANGED',
        'APPLICATION_SECTION_REVIEWED',
        'APPLICATION_RESUBMITTED',
      ],
      required: true,
    },

    previousStatus: {
      type: String,
    },

    newStatus: {
      type: String,
    },

    details: {
      type: Schema.Types.Mixed,
      default: {},
    },

    performedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  {
    timestamps: false,
  }
);

// Indexes for retrieving an application's audit history
auditLogSchema.index({ application: 1, performedAt: -1 });
auditLogSchema.index({ performedBy: 1, performedAt: -1 });

export const AuditLog = mongoose.model<IAuditLog>(
  'AuditLog',
  auditLogSchema
);
