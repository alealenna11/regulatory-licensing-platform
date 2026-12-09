import { Request, Response } from 'express';
import { z } from 'zod';
import { reviewApplicationSection } from '../services/reviewService.js';
import { AuthRequest } from '../middleware/authMiddleware.js';

const reviewSectionSchema = z.object({
  sectionKey: z.string().trim().min(1),
  reviewStatus: z.enum(['ACCEPTED', 'FLAGGED']),
  flaggedFields: z.array(z.string().trim().min(1)).optional(),
  officerFeedback: z.string().trim().max(1000).optional(),
});

export const reviewSection = async (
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

    const validation = reviewSectionSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: 'Invalid review data',
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const result = await reviewApplicationSection(
      applicationId,
      authReq.user.userId,
      validation.data
    );

    res.status(200).json({
      success: true,
      message: 'Application section reviewed successfully',
      data: result,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : 'Failed to review application section';

    const statusCode =
      message === 'Application not found' ||
      message === 'Application section not found'
        ? 404
        : message === 'Invalid application ID' ||
            message === 'Invalid officer ID'
          ? 400
          : message === 'Application is not currently under review'
            ? 409
            : 400;

    console.error('Review application section error:', error);

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
};
