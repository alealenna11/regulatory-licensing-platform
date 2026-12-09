import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { APPLICATION_STATUS } from '../domain/applicationStatus.js';
import { createAuditLog } from './auditService.js';

interface ReviewSectionInput {
  sectionKey: string;
  reviewStatus: 'ACCEPTED' | 'FLAGGED';
  flaggedFields?: string[];
  officerFeedback?: string;
}

export const reviewApplicationSection = async (
  applicationId: string,
  officerId: string,
  input: ReviewSectionInput
) => {
  // Validate IDs
  if (!mongoose.Types.ObjectId.isValid(applicationId)) {
    throw new Error('Invalid application ID');
  }

  if (!mongoose.Types.ObjectId.isValid(officerId)) {
    throw new Error('Invalid officer ID');
  }

  // Validate review input
  if (!['ACCEPTED', 'FLAGGED'].includes(input.reviewStatus)) {
    throw new Error('Invalid review status');
  }

  if (
    input.reviewStatus === 'FLAGGED' &&
    (!input.flaggedFields || input.flaggedFields.length === 0)
  ) {
    throw new Error('Flagged sections must contain at least one flagged field');
  }

  if (
    input.reviewStatus === 'FLAGGED' &&
    !input.officerFeedback?.trim()
  ) {
    throw new Error('Officer feedback is required for flagged sections');
  }

  // Retrieve application
  const application = await Application.findById(applicationId);

  if (!application) {
    throw new Error('Application not found');
  }

  // Only applications under review can be reviewed
  if (application.status !== APPLICATION_STATUS.UNDER_REVIEW) {
    throw new Error('Application is not currently under review');
  }

  // Locate section
  const section = application.sections.find(
    (item) => item.sectionKey === input.sectionKey
  );

  if (!section) {
    throw new Error('Application section not found');
  }

  // Update review result
  section.reviewStatus = input.reviewStatus;
  section.flaggedFields =
    input.reviewStatus === 'FLAGGED'
      ? [...new Set(input.flaggedFields ?? [])]
      : [];

  section.officerFeedback =
    input.reviewStatus === 'FLAGGED'
      ? input.officerFeedback?.trim()
      : undefined;

  await application.save();

   await createAuditLog({
    applicationId: application._id.toString(),
    performedBy: officerId,
    performedByRole: 'OFFICER',
    action: 'APPLICATION_SECTION_REVIEWED',
    details: {
      applicationNumber: application.applicationNumber,
      sectionKey: section.sectionKey,
      reviewStatus: section.reviewStatus,
      flaggedFields: section.flaggedFields,
      officerFeedback: section.officerFeedback,
    },
  });

  return {
    applicationId: application._id.toString(),
    applicationNumber: application.applicationNumber,
    sectionKey: section.sectionKey,
    reviewStatus: section.reviewStatus,
    flaggedFields: section.flaggedFields,
    officerFeedback: section.officerFeedback,
  };
};
