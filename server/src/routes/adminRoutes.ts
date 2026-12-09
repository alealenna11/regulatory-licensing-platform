
import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

import {
  getAdminDashboard,
  getAdminApplicationDetails,
  getAdminApplications,
} from '../controllers/adminController.js';
import { transitionAdminApplicationStatus } from '../controllers/adminWorkflowController.js';

const router = Router();

// All Admin routes require authentication and Admin access
router.use(protect);
router.use(authorizeRoles('ADMIN'));

// Retrieve Admin dashboard statistics and recent applications
router.get('/dashboard', getAdminDashboard);

router.get('/applications', getAdminApplications);

// Retrieve details of a specific application
router.get('/applications/:id', getAdminApplicationDetails);
// Approve or reject an application awaiting final approval
router.patch(
  '/applications/:id/status',
  transitionAdminApplicationStatus
);
export default router;
