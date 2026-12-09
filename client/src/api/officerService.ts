
import api from './client';

export interface ReviewSectionData {
  sectionKey: string;
  reviewStatus: 'ACCEPTED' | 'FLAGGED';
  flaggedFields?: string[];
  officerFeedback?: string;
}

export interface TransitionStatusData {
  nextStatus: string;
}

export interface HistoryUser {
  _id: string;
  name: string;
  email: string;
}

export interface AuditLogRecord {
  _id: string;
  application: string;
  performedBy: HistoryUser | null;
  performedByRole: 'OPERATOR' | 'OFFICER' | 'ADMIN';
  action: string;
  previousStatus?: string;
  newStatus?: string;
  details?: Record<string, unknown>;
  performedAt: string;
}

export interface RevisionChange {
  _id: string;
  sectionKey: string;
  field: string;
  previousValue: unknown;
  newValue: unknown;
}

export interface ApplicationRevisionRecord {
  _id: string;
  application: string;
  revisionNumber: number;
  submittedBy: HistoryUser | null;
  changes: RevisionChange[];
  submittedAt: string;
}

export interface NotificationRecord {
  id: string;
  applicationId?: string;
  applicationNumber: string;
  businessName: string;
  action: string;
  message: string;
  performedBy: string;
  performedAt: string;
  previousStatus?: string;
  newStatus?: string;
}

export interface NotificationsResponse {
  success: boolean;
  count: number;
  data: NotificationRecord[];
}

export const getAllApplications = async () => {
  const response = await api.get('/officer/applications');
  return response.data;
};

export const getApplicationForOfficer = async (id: string) => {
  const response = await api.get(`/officer/applications/${id}`);
  return response.data;
};

export const reviewApplicationSection = async (
  id: string,
  data: ReviewSectionData
) => {
  const response = await api.patch(
    `/officer/applications/${id}/review`,
    data
  );

  return response.data;
};

export const transitionApplicationStatus = async (
  id: string,
  data: TransitionStatusData
) => {
  const response = await api.patch(
    `/officer/applications/${id}/status`,
    data
  );

  return response.data;
};

// Retrieve audit history for an application
export const getApplicationAuditHistory = async (id: string) => {
  const response = await api.get(
    `/officer/applications/${id}/audit-history`
  );

  return response.data;
};

// Retrieve revision history for an application
export const getApplicationRevisionHistory = async (id: string) => {
  const response = await api.get(
    `/officer/applications/${id}/revision-history`
  );

  return response.data;
};

// Retrieve notifications for the logged-in Officer
export const getOfficerNotifications =
  async (): Promise<NotificationsResponse> => {
    const response = await api.get<NotificationsResponse>(
      '/officer/notifications'
    );

    return response.data;
  };
