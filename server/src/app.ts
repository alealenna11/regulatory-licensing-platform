import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { protect } from './middleware/authMiddleware.js';
import type { AuthRequest } from './middleware/authMiddleware.js';
import { authorizeRoles } from './middleware/roleMiddleware.js';

import authRoutes from './routes/authRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import officerRoutes from './routes/officerRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

const app = express();

app.use(helmet());

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/officer', officerRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Regulatory Licensing Platform API is running',
  });
});

app.get(
  '/api/operator/profile',
  protect,
  authorizeRoles('OPERATOR'),
  (req: AuthRequest, res) => {
    res.status(200).json({
      success: true,
      message: 'Operator access granted',
      user: req.user,
    });
  }
);

export default app;
