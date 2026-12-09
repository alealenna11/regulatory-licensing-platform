
import { IApplication } from '../models/Application.js';

// Convert internal application statuses into Operator-facing statuses.
// The internal approval stage must remain confidential.
const getOperatorStatus = (status: IApplication['status']): string => {
  switch (status) {
    case 'PENDING_APPROVAL':
      return 'UNDER_REVIEW';

    default:
      return status;
  }
};

// Return only information intended for the Operator.
export const presentOperatorApplication = (application: IApplication) => {
  return {
    id: application._id.toString(),
    applicationNumber: application.applicationNumber,

    businessName: application.businessName,
    businessRegistrationNumber: application.businessRegistrationNumber,
    businessAddress: application.businessAddress,

    contactName: application.contactName,
    contactEmail: application.contactEmail,
    contactPhone: application.contactPhone,

    licenseType: application.licenseType,

    status: getOperatorStatus(application.status),

    sections: application.sections.map((section) => ({
      sectionKey: section.sectionKey,
      title: section.title,
      responses: section.responses,
      reviewStatus: section.reviewStatus,
      flaggedFields: section.flaggedFields,
      officerFeedback: section.officerFeedback,
    })),

    submittedAt: application.submittedAt,
    createdAt: application.createdAt,
    updatedAt: application.updatedAt,
  };
};
