
import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { canTransition } from '../domain/applicationWorkflow.js';
import { ApplicationStatus } from '../domain/applicationStatus.js';
import { createAuditLog } from './auditService.js';

type ActorRole = 'OPERATOR' | 'OFFICER' | 'ADMIN';

export const transitionApplicationStatus = async (
  applicationId: string,
  actorId: string,
  nextStatus: ApplicationStatus,
  actorRole: ActorRole
) => {
  // 1. Validate application ID
  if (!mongoose.Types.ObjectId.isValid(applicationId)) {
    throw new Error('Invalid application ID');
  }

  // 2. Validate actor ID
  if (!mongoose.Types.ObjectId.isValid(actorId)) {
    throw new Error('Invalid user ID');
  }

  // 3. Find the application
  const application = await Application.findById(applicationId);

  if (!application) {
    throw new Error('Application not found');
  }

  // 4. Validate the requested transition
  if (!canTransition(application.status, nextStatus)) {
    throw new Error(
      `Cannot transition application from ${application.status} to ${nextStatus}`
    );
  }

  // 5. Capture the previous status
  const previousStatus = application.status;

  application.status = nextStatus;

  await application.save();

  // 6. Record the audit event using the actual actor role
  await createAuditLog({
    applicationId: application._id.toString(),
    performedBy: actorId,
    performedByRole: actorRole,
    action: 'APPLICATION_STATUS_CHANGED',
    previousStatus,
    newStatus: nextStatus,
    details: {
      applicationNumber: application.applicationNumber,
    },
  });

  // 7. Return updated application details
  return {
    applicationId: application._id.toString(),
    applicationNumber: application.applicationNumber,
    previousStatus,
    currentStatus: application.status,
  };
};
