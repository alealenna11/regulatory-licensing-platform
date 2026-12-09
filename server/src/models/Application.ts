import mongoose, { Schema, Document, Types } from 'mongoose';
import {
  APPLICATION_STATUS,
  ApplicationStatus,
} from '../domain/applicationStatus.js';


// Review status for each application section
export type SectionReviewStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'FLAGGED';

// Individual application checklist section
export interface IApplicationSection {
  sectionKey: string;
  title: string;
  responses: Record<string, unknown>;
  reviewStatus: SectionReviewStatus;
  flaggedFields: string[];
  officerFeedback?: string;
}

// Main application document
export interface IApplication extends Document {
  applicationNumber: string;
  applicant: Types.ObjectId;

  businessName: string;
  businessRegistrationNumber: string;
  businessAddress: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  licenseType: string;

  status: ApplicationStatus;
  sections: IApplicationSection[];

  submittedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const applicationSectionSchema = new Schema<IApplicationSection>(
  {
    sectionKey: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    responses: {
      type: Schema.Types.Mixed,
      default: {},
    },
    reviewStatus: {
      type: String,
      enum: ['PENDING', 'ACCEPTED', 'FLAGGED'],
      default: 'PENDING',
      required: true,
    },
    flaggedFields: {
      type: [String],
      default: [],
    },
    officerFeedback: {
      type: String,
      trim: true,
    },
  },
  {
    _id: false,
    minimize: false,
  }
);

const applicationSchema = new Schema<IApplication>(
  {
    applicationNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    applicant: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    businessName: {
      type: String,
      required: true,
      trim: true,
    },

    businessRegistrationNumber: {
      type: String,
      required: true,
      trim: true,
    },

    businessAddress: {
      type: String,
      required: true,
      trim: true,
    },

    contactName: {
      type: String,
      required: true,
      trim: true,
    },

    contactEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    contactPhone: {
      type: String,
      required: true,
      trim: true,
    },

    licenseType: {
      type: String,
      required: true,
      trim: true,
    },

    status: {
      type: String,
      enum: Object.values(APPLICATION_STATUS),
      default: APPLICATION_STATUS.APPLICATION_RECEIVED,
      required: true,
    },

    sections: {
      type: [applicationSectionSchema],
      default: [],
    },

    submittedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for commonly used application searches
applicationSchema.index({ applicant: 1, createdAt: -1 });
applicationSchema.index({ status: 1, createdAt: -1 });

export const Application = mongoose.model<IApplication>(
  'Application',
  applicationSchema
);
