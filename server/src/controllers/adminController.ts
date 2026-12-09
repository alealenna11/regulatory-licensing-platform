import { Request, Response } from 'express';
import { Application } from '../models/Application.js';
import type { ApplicationStatus } from '../domain/applicationStatus.js';

import mongoose from 'mongoose';

const UNDER_REVIEW_STATUSES: ApplicationStatus[] = [
  'UNDER_REVIEW',
  'PRE_SITE_RESUBMITTED',
  'SITE_VISIT_SCHEDULED',
  'SITE_VISIT_DONE',
  'POST_SITE_CLARIFICATION_RESUBMITTED',
  'PENDING_APPROVAL',
];

const ACTION_REQUIRED_STATUSES: ApplicationStatus[] = [
  'PENDING_PRE_SITE_RESUBMISSION',
  'AWAITING_POST_SITE_CLARIFICATION',
  'PENDING_POST_SITE_RESUBMISSION',
];

export const getAdminDashboard = async (
  _req: Request,
  res: Response
): Promise<void> => {
  try {
    const [
      totalApplications,
      underReview,
      approved,
      actionRequired,
      recentApplications,
    ] = await Promise.all([
      Application.countDocuments(),
      Application.countDocuments({
        status: { $in: UNDER_REVIEW_STATUSES },
      }),
      Application.countDocuments({
        status: 'APPROVED',
      }),
      Application.countDocuments({
        status: { $in: ACTION_REQUIRED_STATUSES },
      }),
      Application.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select(
          'applicationNumber businessName licenseType status createdAt'
        )
        .lean(),
    ]);

    res.status(200).json({
      success: true,
      data: {
        statistics: {
          totalApplications,
          underReview,
          approved,
          actionRequired,
        },
        recentApplications,
      },
    });
  } catch (error) {
    console.error('Admin dashboard error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve dashboard data',
    });
  }
};


export const getAdminApplicationDetails = async (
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
    console.error('Get Admin application details error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve application details',
    });
  }
};


export const getAdminApplications = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const search =
      typeof req.query.search === 'string'
        ? req.query.search.trim()
        : '';

    const status =
      typeof req.query.status === 'string'
        ? req.query.status.trim()
        : '';

    const page = Math.max(
      1,
      Number.parseInt(
        typeof req.query.page === 'string' ? req.query.page : '1',
        10
      ) || 1
    );

    const limit = 10;
    const skip = (page - 1) * limit;

    const validStatuses: ApplicationStatus[] = [
      'APPLICATION_RECEIVED',
      'UNDER_REVIEW',
      'PENDING_PRE_SITE_RESUBMISSION',
      'PRE_SITE_RESUBMITTED',
      'SITE_VISIT_SCHEDULED',
      'SITE_VISIT_DONE',
      'AWAITING_POST_SITE_CLARIFICATION',
      'PENDING_POST_SITE_RESUBMISSION',
      'POST_SITE_CLARIFICATION_RESUBMITTED',
      'PENDING_APPROVAL',
      'APPROVED',
      'REJECTED',
    ];

    if (status && !validStatuses.includes(status as ApplicationStatus)) {
      res.status(400).json({
        success: false,
        message: 'Invalid application status',
      });
      return;
    }

    const filter: Record<string, unknown> = {};

    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        '\\$&'
      );

      filter.$or = [
        { applicationNumber: { $regex: escapedSearch, $options: 'i' } },
        { businessName: { $regex: escapedSearch, $options: 'i' } },
      ];
    }

    if (status) {
      filter.status = status;
    }

    const [applications, totalApplications] = await Promise.all([
      Application.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select(
          'applicationNumber businessName businessRegistrationNumber licenseType status createdAt updatedAt submittedAt'
        )
        .lean(),

      Application.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: {
        applications,
        pagination: {
          currentPage: page,
          pageSize: limit,
          totalApplications,
          totalPages: Math.ceil(totalApplications / limit),
        },
      },
    });
  } catch (error) {
    console.error('Get Admin applications error:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to retrieve applications',
    });
  }
};


