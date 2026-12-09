import { Request, Response } from 'express';
import { z } from 'zod';
import { resubmitApplication } from '../services/resubmissionService.js';
import { AuthRequest } from '../middleware/authMiddleware.js';

const resubmissionSchema = z.object({
  sectionKey: z.string().trim().min(1),
  responses: z.record(z.string(), z.unknown()).refine(
    (responses) => Object.keys(responses).length > 0,
    'At least one field must be provided'
  ),
});

export const resubmitApplicationController = async (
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

    const validation = resubmissionSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: 'Invalid resubmission data',
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await resubmitApplication(
      applicationId,
      authReq.user.userId,
      validation.data
    );

    res.status(200).json({
      success: true,
      message: 'Application resubmitted successfully',
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Failed to resubmit application';

    const statusCode =
      message === 'Application not found' ||
      message === 'Application section not found'
        ? 404
        : message === 'Invalid application ID' ||
            message === 'Invalid applicant ID'
          ? 400
          : 409;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};
