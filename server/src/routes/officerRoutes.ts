
import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

import { reviewSection } from '../controllers/reviewController.js';
import { transitionStatus } from '../controllers/workflowController.js';

import {
  getAllApplications,
  getApplicationForOfficer,
} from '../controllers/officerController.js';

import {
  getApplicationAuditHistory,
  getApplicationRevisionHistory,
} from '../controllers/historyController.js';

import { getNotifications } from '../controllers/notificationController.js';

const router = Router();

// Require authentication and Officer role for all routes
router.use(protect);
router.use(authorizeRoles('OFFICER'));

// Retrieve Officer notifications
router.get('/notifications', getNotifications);

// Retrieve all applications
router.get('/applications', getAllApplications);

// Retrieve a specific application
router.get('/applications/:id', getApplicationForOfficer);

// Review an application section
router.patch('/applications/:id/review', reviewSection);

// Transition application status
router.patch('/applications/:id/status', transitionStatus);

// Retrieve application audit history
router.get(
  '/applications/:id/audit-history',
  getApplicationAuditHistory
);

// Retrieve application revision history
router.get(
  '/applications/:id/revision-history',
  getApplicationRevisionHistory
);

export default router;
