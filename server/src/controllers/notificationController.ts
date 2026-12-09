
import type { Response } from 'express';
import { Types } from 'mongoose';

import { AuditLog } from '../models/AuditLog.js';
import { Application } from '../models/Application.js';
import type { AuthRequest } from '../middleware/authMiddleware.js';

const RESUBMISSION_STATUSES = [
  'PENDING_PRE_SITE_RESUBMISSION',
  'PENDING_POST_SITE_RESUBMISSION',
] as const;

export const getNotifications = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
      return;
    }

    const { userId, role } = req.user;

    let notifications;

    if (role === 'OPERATOR') {
      // Operators can only receive activity for their own applications.
      const applications = await Application.find({
        applicant: userId,
      }).select('_id');

      const applicationIds: Types.ObjectId[] = applications.map(
        (application) => application._id
      );

      if (applicationIds.length === 0) {
        res.status(200).json({
          success: true,
          count: 0,
          data: [],
        });
        return;
      }

      notifications = await AuditLog.find({
        application: { $in: applicationIds },
        action: 'APPLICATION_STATUS_CHANGED',
        newStatus: { $in: [...RESUBMISSION_STATUSES] },
        performedByRole: 'OFFICER',
      })
        .populate('performedBy', 'name')
        .populate('application', 'applicationNumber businessName')
        .sort({ performedAt: -1 })
        .limit(30)
        .lean();
    } else if (role === 'OFFICER') {
      // Officers receive notifications when Operators resubmit applications.
      notifications = await AuditLog.find({
        action: 'APPLICATION_RESUBMITTED',
        performedByRole: 'OPERATOR',
      })
        .populate('performedBy', 'name')
        .populate('application', 'applicationNumber businessName')
        .sort({ performedAt: -1 })
        .limit(30)
        .lean();
    } else {
      res.status(403).json({
        success: false,
        message: 'Notifications are not available for this role',
      });
      return;
    }

    const data = notifications.map((notification) => {
      const application = notification.application as unknown as {
        _id: Types.ObjectId;
        applicationNumber: string;
        businessName: string;
      } | null;

      const actor = notification.performedBy as unknown as {
        name: string;
      } | null;

      return {
        id: notification._id.toString(),
        applicationId: application?._id?.toString(),
        applicationNumber:
          application?.applicationNumber ?? 'Unknown',
        businessName:
          application?.businessName ?? 'Unknown business',
        action: notification.action,
        message:
          role === 'OPERATOR'
            ? `An officer has requested further information for ${application?.applicationNumber ?? 'your application'}.`
            : `An operator has resubmitted ${application?.applicationNumber ?? 'an application'}.`,
        performedBy:
          role === 'OPERATOR'
            ? 'Licensing Officer'
            : actor?.name ?? 'Unknown user',
        performedAt: notification.performedAt,
        previousStatus: notification.previousStatus,
        newStatus: notification.newStatus,
      };
    });

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (error) {
    console.error('Error retrieving notifications:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve notifications',
    });
  }
};
