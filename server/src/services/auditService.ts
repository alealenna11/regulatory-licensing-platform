import mongoose from 'mongoose';
import { AuditLog, AuditAction } from '../models/AuditLog.js';

interface CreateAuditLogInput {
  applicationId: string;
  performedBy: string;
  performedByRole: 'OPERATOR' | 'OFFICER' | 'ADMIN';
  action: AuditAction;
  previousStatus?: string;
  newStatus?: string;
  details?: Record<string, unknown>;
}

export const createAuditLog = async (
  input: CreateAuditLogInput
) => {
  if (!mongoose.Types.ObjectId.isValid(input.applicationId)) {
    throw new Error('Invalid application ID for audit log');
  }

  if (!mongoose.Types.ObjectId.isValid(input.performedBy)) {
    throw new Error('Invalid user ID for audit log');
  }

  const auditLog = await AuditLog.create({
    application: new mongoose.Types.ObjectId(input.applicationId),
    performedBy: new mongoose.Types.ObjectId(input.performedBy),
    performedByRole: input.performedByRole,
    action: input.action,
    previousStatus: input.previousStatus,
    newStatus: input.newStatus,
    details: input.details ?? {},
    performedAt: new Date(),
  });

  return auditLog;
};
