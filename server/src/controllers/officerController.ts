
import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Application } from '../models/Application.js';

// Retrieve all applications for Officer review
export const getAllApplications = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const applications = await Application.find()
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications.map((application) => ({
        id: application._id.toString(),
        applicationNumber: application.applicationNumber,
        businessName: application.businessName,
        businessRegistrationNumber:
          application.businessRegistrationNumber,
        businessAddress: application.businessAddress,
        contactName: application.contactName,
        contactEmail: application.contactEmail,
        contactPhone: application.contactPhone,
        licenseType: application.licenseType,
        applicant: application.applicant.toString(),
        status: application.status,
        sections: application.sections,
        submittedAt: application.submittedAt,
        createdAt: application.createdAt,
        updatedAt: application.updatedAt,
      })),
    });
  } catch (error) {
    console.error('Get all applications error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve applications',
    });
  }
};

// Retrieve a specific application for Officer review
export const getApplicationForOfficer = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const applicationId = req.params.id;

    if (
      typeof applicationId !== 'string' ||
      !mongoose.Types.ObjectId.isValid(applicationId)
    ) {
      res.status(400).json({
        success: false,
        message: 'Invalid application ID',
      });
      return;
    }

    const application = await Application.findById(applicationId);

    if (!application) {
      res.status(404).json({
        success: false,
        message: 'Application not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: {
        id: application._id.toString(),
        applicationNumber: application.applicationNumber,
        businessName: application.businessName,
        businessRegistrationNumber:
          application.businessRegistrationNumber,
        businessAddress: application.businessAddress,
        contactName: application.contactName,
        contactEmail: application.contactEmail,
        contactPhone: application.contactPhone,
        licenseType: application.licenseType,
        applicant: application.applicant.toString(),
        status: application.status,
        sections: application.sections,
        submittedAt: application.submittedAt,
        createdAt: application.createdAt,
        updatedAt: application.updatedAt,
      },
    });
  } catch (error) {
    console.error('Get application for Officer error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve application',
    });
  }
};
