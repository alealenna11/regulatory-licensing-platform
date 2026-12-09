
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { User } from '../models/User.js';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    role: 'OPERATOR' | 'OFFICER' | 'ADMIN';
  };
}

interface JwtPayload {
  userId: string;
  role: 'OPERATOR' | 'OFFICER' | 'ADMIN';
}

export const protect = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
      return;
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Invalid authentication token',
      });
      return;
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

    if (
      !decoded.userId ||
      !mongoose.Types.ObjectId.isValid(decoded.userId) ||
      !['OPERATOR', 'OFFICER', 'ADMIN'].includes(decoded.role)
    ) {
      res.status(401).json({
        success: false,
        message: 'Invalid authentication token',
      });
      return;
    }

    const user = await User.findById(decoded.userId).select('_id role isActive');

    if (!user || !user.isActive) {
      res.status(401).json({
        success: false,
        message: 'User account is unavailable',
      });
      return;
    }

    if (user.role !== decoded.role) {
      res.status(401).json({
        success: false,
        message: 'Authentication token is no longer valid',
      });
      return;
    }

    req.user = {
      userId: user._id.toString(),
      role: user.role,
    };

    next();
  } catch {
    res.status(401).json({
      success: false,
      message: 'Invalid or expired token',
    });
  }
};
