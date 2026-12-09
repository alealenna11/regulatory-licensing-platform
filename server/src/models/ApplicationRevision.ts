import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IApplicationRevision extends Document {
  application: Types.ObjectId;
  revisionNumber: number;
  submittedBy: Types.ObjectId;
  changes: {
    sectionKey: string;
    field: string;
    previousValue: unknown;
    newValue: unknown;
  }[];
  submittedAt: Date;
}

const applicationRevisionSchema = new Schema<IApplicationRevision>(
  {
    application: {
      type: Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true,
    },

    revisionNumber: {
      type: Number,
      required: true,
    },

    submittedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    changes: [
      {
        sectionKey: {
          type: String,
          required: true,
        },
        field: {
          type: String,
          required: true,
        },
        previousValue: {
          type: Schema.Types.Mixed,
        },
        newValue: {
          type: Schema.Types.Mixed,
        },
      },
    ],

    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

// Prevent duplicate revision numbers for the same application
applicationRevisionSchema.index(
  { application: 1, revisionNumber: 1 },
  { unique: true }
);

export const ApplicationRevision = mongoose.model<IApplicationRevision>(
  'ApplicationRevision',
  applicationRevisionSchema
);
