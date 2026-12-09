import mongoose from 'mongoose';
import { Application } from '../models/Application.js';
import { APPLICATION_STATUS } from '../domain/applicationStatus.js';
import { createAuditLog } from './auditService.js';

interface CreateApplicationInput {
  businessName: string;
  businessRegistrationNumber: string;
  businessAddress: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  licenseType: string;
}

export const createApplication = async (
  applicantId: string,
  input: CreateApplicationInput
) => {
  if (!mongoose.Types.ObjectId.isValid(applicantId)) {
    throw new Error('Invalid applicant ID');
  }

  const applicationNumber = `LIC-${Date.now()}`;

  const application = await Application.create({
    applicationNumber,
    applicant: new mongoose.Types.ObjectId(applicantId),

    businessName: input.businessName,
    businessRegistrationNumber: input.businessRegistrationNumber,
    businessAddress: input.businessAddress,
    contactName: input.contactName,
    contactEmail: input.contactEmail,
    contactPhone: input.contactPhone,
    licenseType: input.licenseType,

    status: APPLICATION_STATUS.APPLICATION_RECEIVED,

  sections: [
  {
    sectionKey: 'BUSINESS_INFORMATION',
    title: 'Business Information',
    responses: {
      businessName: input.businessName,
      businessRegistrationNumber: input.businessRegistrationNumber,
      businessAddress: input.businessAddress,
    },
    reviewStatus: 'PENDING',
    flaggedFields: [],
  },
],

submittedAt: new Date(),

  });

     await createAuditLog({
    applicationId: application._id.toString(),
    performedBy: applicantId,
    performedByRole: 'OPERATOR',
    action: 'APPLICATION_CREATED',
    newStatus: application.status,
    details: {
      applicationNumber: application.applicationNumber,
      businessName: application.businessName,
    },
  });
  
  return application;
};

export const getApplicantApplications = async (
  applicantId: string
) => {
  if (!mongoose.Types.ObjectId.isValid(applicantId)) {
    throw new Error('Invalid applicant ID');
  }

  return Application.find({
    applicant: applicantId,
  }).sort({ createdAt: -1 });
};

export const getApplicationById = async (
  applicationId: string,
  applicantId?: string
) => {
  if (!mongoose.Types.ObjectId.isValid(applicationId)) {
    throw new Error('Invalid application ID');
  }

  const query: {
    _id: string;
    applicant?: string;
  } = {
    _id: applicationId,
  };

  if (applicantId) {
    if (!mongoose.Types.ObjectId.isValid(applicantId)) {
      throw new Error('Invalid applicant ID');
    }

    query.applicant = applicantId;
  }

  return Application.findOne(query);
};
