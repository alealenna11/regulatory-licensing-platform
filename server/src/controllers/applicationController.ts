
import { Request, Response } from 'express';
import { z } from 'zod';
import {
  createApplication,
  getApplicantApplications,
  getApplicationById,
} from '../services/applicationService.js';
import { AuthRequest } from '../middleware/authMiddleware.js';
import { presentOperatorApplication } from '../utils/applicationPresenter.js';

// Validate application creation requests
const createApplicationSchema = z.object({
  businessName: z.string().trim().min(2).max(150),
  businessRegistrationNumber: z.string().trim().min(1).max(50),
  businessAddress: z.string().trim().min(5).max(300),
  contactName: z.string().trim().min(2).max(100),
  contactEmail: z.string().trim().email(),
  contactPhone: z.string().trim().min(8).max(20),
  licenseType: z.string().trim().min(2).max(100),
});

// Create a new licensing application
export const createApplicationController = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const authReq = req as AuthRequest;

    if (!authReq.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
      return;
    }

    const validation = createApplicationSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: 'Invalid application data',
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const application = await createApplication(
      authReq.user.userId,
      validation.data
    );

    res.status(201).json({
      success: true,
      message: 'Application created successfully',
      data: presentOperatorApplication(application),
    });
  } catch (error) {
    console.error('Create application error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to create application',
    });
  }
};

// Retrieve applications belonging to the logged-in applicant
export const getMyApplications = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const authReq = req as AuthRequest;

    if (!authReq.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
      return;
    }

    const applications = await getApplicantApplications(
      authReq.user.userId
    );

    res.status(200).json({
      success: true,
      count: applications.length,
      data: applications.map(presentOperatorApplication),
    });
  } catch (error) {
    console.error('Get applications error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve applications',
    });
  }
};

// Retrieve one application belonging to the logged-in applicant
export const getMyApplicationById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const authReq = req as AuthRequest;

    if (!authReq.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
      return;
    }

    const applicationId = req.params.id;

        if (typeof applicationId !== 'string') {
        res.status(400).json({
            success: false,
            message: 'Invalid application ID',
        });
        return;
        }

        const application = await getApplicationById(
        applicationId,
        authReq.user.userId
);

    if (!application) {
      res.status(404).json({
        success: false,
        message: 'Application not found',
      });
      return;
    }

    res.status(200).json({
      success: true,
      data: presentOperatorApplication(application),
    });
  } catch (error) {
    console.error('Get application error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve application',
    });
  }
};
