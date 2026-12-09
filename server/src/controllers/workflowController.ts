
import { Request, Response } from 'express';
import { z } from 'zod';
import { transitionApplicationStatus } from '../services/workflowService.js';
import { AuthRequest } from '../middleware/authMiddleware.js';
import { APPLICATION_STATUS } from '../domain/applicationStatus.js';

const transitionSchema = z.object({
  nextStatus: z.nativeEnum(APPLICATION_STATUS),
});

export const transitionStatus = async (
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

    const validation = transitionSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: 'Invalid transition data',
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await transitionApplicationStatus(
      applicationId,
      authReq.user.userId,
      validation.data.nextStatus,
      'OFFICER'
    );

    res.status(200).json({
      success: true,
      message: 'Application status updated successfully',
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Failed to update application status';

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
