
import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

import { resubmitApplicationController } from '../controllers/resubmissionController.js';

import {
  createApplicationController,
  getMyApplications,
  getMyApplicationById,
} from '../controllers/applicationController.js';

import { getNotifications } from '../controllers/notificationController.js';

const router = Router();

// All application routes require authentication and Operator access
router.use(protect);
router.use(authorizeRoles('OPERATOR'));

// Retrieve notifications for the logged-in Operator
router.get('/notifications', getNotifications);

// Create an application
router.post('/', createApplicationController);

// Retrieve all applications belonging to the logged-in Operator
router.get('/', getMyApplications);

// Retrieve one application belonging to the logged-in Operator
router.get('/:id', getMyApplicationById);

// Resubmit flagged application fields
router.patch('/:id/resubmit', resubmitApplicationController);

export default router;
