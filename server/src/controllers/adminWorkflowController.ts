
import { Request, Response } from 'express';
import { z } from 'zod';
import { transitionApplicationStatus } from '../services/workflowService.js';
import { AuthRequest } from '../middleware/authMiddleware.js';

const adminDecisionSchema = z.object({
  nextStatus: z.enum(['APPROVED', 'REJECTED']),
});

export const transitionAdminApplicationStatus = async (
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

    const validation = adminDecisionSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: 'Invalid admin decision',
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await transitionApplicationStatus(
      applicationId,
      authReq.user.userId,
      validation.data.nextStatus,
      'ADMIN'
    );

    res.status(200).json({
      success: true,
      message: `Application ${validation.data.nextStatus.toLowerCase()} successfully`,
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Failed to process admin decision';

    const statusCode =
      message === 'Application not found'
        ? 404
        : message === 'Invalid application ID' ||
            message === 'Invalid user ID'
          ? 400
          : message.startsWith('Cannot transition')
            ? 409
            : 500;

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};
