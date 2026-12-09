
import mongoose from 'mongoose';
import type { Request, Response } from 'express';

import { Application } from '../models/Application.js';
import { AuditLog } from '../models/AuditLog.js';
import { ApplicationRevision } from '../models/ApplicationRevision.js';

export const getApplicationAuditHistory = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req.params.id;

    if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID',
      });
    }

    const application = await Application.findById(id).select(
      '_id applicationNumber businessName'
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    const auditLogs = await AuditLog.find({
      application: application._id,
    })
      .populate('performedBy', 'name email')
      .sort({ performedAt: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: auditLogs.length,
      application: {
        id: application._id,
        applicationNumber: application.applicationNumber,
        businessName: application.businessName,
      },
      data: auditLogs,
    });
  } catch (error) {
    console.error('Error retrieving application audit history:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve application audit history',
    });
  }
};

export const getApplicationRevisionHistory = async (
  req: Request,
  res: Response
) => {
  try {
    const id = req.params.id;

    if (typeof id !== 'string' || !mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid application ID',
      });
    }

    const application = await Application.findById(id).select(
      '_id applicationNumber businessName'
    );

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    const revisions = await ApplicationRevision.find({
      application: application._id,
    })
      .populate('submittedBy', 'name email')
      .sort({ revisionNumber: -1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: revisions.length,
      application: {
        id: application._id,
        applicationNumber: application.applicationNumber,
        businessName: application.businessName,
      },
      data: revisions,
    });
  } catch (error) {
    console.error('Error retrieving application revision history:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to retrieve application revision history',
    });
  }
};
