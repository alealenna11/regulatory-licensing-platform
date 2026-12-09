
import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { ApplicationRevision } from '../models/ApplicationRevision.js';
import { createAuditLog } from './auditService.js';

import {
  APPLICATION_STATUS,
  ApplicationStatus,
} from '../domain/applicationStatus.js';

interface ResubmitApplicationInput {
  sectionKey: string;
  responses: Record<string, unknown>;
}

export const resubmitApplication = async (
  applicationId: string,
  applicantId: string,
  input: ResubmitApplicationInput
) => {
  // 1. Validate IDs
  if (!mongoose.Types.ObjectId.isValid(applicationId)) {
    throw new Error('Invalid application ID');
  }

  if (!mongoose.Types.ObjectId.isValid(applicantId)) {
    throw new Error('Invalid applicant ID');
  }

  // 2. Find the application belonging to this Operator
  const application = await Application.findOne({
    _id: applicationId,
    applicant: applicantId,
  });

  if (!application) {
    throw new Error('Application not found');
  }

  // 3. Check that the application is awaiting resubmission
  const allowedStatuses: ApplicationStatus[] = [
    APPLICATION_STATUS.PENDING_PRE_SITE_RESUBMISSION,
    APPLICATION_STATUS.PENDING_POST_SITE_RESUBMISSION,
  ];

  if (!allowedStatuses.includes(application.status)) {
    throw new Error('Application is not awaiting resubmission');
  }

  // 4. Find the section
  const section = application.sections.find(
    (item) => item.sectionKey === input.sectionKey
  );

  if (!section) {
    throw new Error('Application section not found');
  }

  // 5. Only flagged sections can be resubmitted
  if (section.reviewStatus !== 'FLAGGED') {
    throw new Error('This section has not been flagged for correction');
  }

  if (section.flaggedFields.length === 0) {
    throw new Error('No fields have been flagged for correction');
  }

  // 6. Reject any fields that were not flagged
  const submittedFields = Object.keys(input.responses);

  const invalidFields = submittedFields.filter(
    (field) => !section.flaggedFields.includes(field)
  );

  if (invalidFields.length > 0) {
    throw new Error(
      `You can only update flagged fields: ${section.flaggedFields.join(', ')}`
    );
  }

  // 7. Record changes
  const changes = submittedFields.map((field) => ({
    sectionKey: section.sectionKey,
    field,
    previousValue: section.responses[field],
    newValue: input.responses[field],
  }));

  // 8. Determine the next revision number
  const latestRevision = await ApplicationRevision.findOne({
    application: application._id,
  }).sort({ revisionNumber: -1 });

  const revisionNumber = (latestRevision?.revisionNumber ?? 0) + 1;

  // 9. Save revision history
  await ApplicationRevision.create({
    application: application._id,
    revisionNumber,
    submittedBy: new mongoose.Types.ObjectId(applicantId),
    changes,
  });

  // 10. Update only the flagged fields submitted
  const topLevelFields = [
    'businessName',
    'businessRegistrationNumber',
    'businessAddress',
    'contactName',
    'contactEmail',
    'contactPhone',
    'licenseType',
  ];

  for (const field of submittedFields) {
    section.responses[field] = input.responses[field];

    // Synchronise fields that also exist at application level
    if (topLevelFields.includes(field)) {
      application.set(field, input.responses[field]);
    }
  }

  // 11. Clear the review feedback after resubmission
  section.reviewStatus = 'PENDING';
  section.flaggedFields = [];
  section.officerFeedback = undefined;

  // 12. Update application status
  const previousStatus = application.status;

  application.status =
    application.status === APPLICATION_STATUS.PENDING_PRE_SITE_RESUBMISSION
      ? APPLICATION_STATUS.PRE_SITE_RESUBMITTED
      : APPLICATION_STATUS.POST_SITE_CLARIFICATION_RESUBMITTED;

  // Explicitly mark sections as modified
  application.markModified('sections');

  await application.save();

  // 13. Record the resubmission in the audit trail
  await createAuditLog({
    applicationId: application._id.toString(),
    performedBy: applicantId,
    performedByRole: 'OPERATOR',
    action: 'APPLICATION_RESUBMITTED',
    previousStatus,
    newStatus: application.status,
    details: {
      applicationNumber: application.applicationNumber,
      sectionKey: section.sectionKey,
      updatedFields: submittedFields,
      revisionNumber,
    },
  });

  return {
    applicationId: application._id.toString(),
    applicationNumber: application.applicationNumber,
    revisionNumber,
    sectionKey: section.sectionKey,
    updatedFields: submittedFields,
    status: application.status,
  };
};
