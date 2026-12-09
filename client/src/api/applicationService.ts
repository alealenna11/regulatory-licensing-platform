
import api from './client';

export interface CreateApplicationData {
  businessName: string;
  businessRegistrationNumber: string;
  businessAddress: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  licenseType: string;
}

export interface ResubmitApplicationData {
  sectionKey: string;
  responses: Record<string, unknown>;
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

export const createApplication = async (
  data: CreateApplicationData
) => {
  const response = await api.post('/applications', data);
  return response.data;
};

export const getMyApplications = async () => {
  const response = await api.get('/applications');
  return response.data;
};

export const getMyApplicationById = async (id: string) => {
  const response = await api.get(`/applications/${id}`);
  return response.data;
};

export const resubmitApplication = async (
  id: string,
  data: ResubmitApplicationData
) => {
  const response = await api.patch(
    `/applications/${id}/resubmit`,
    data
  );

  return response.data;
};

// Retrieve notifications for the logged-in Operator
export const getOperatorNotifications =
  async (): Promise<NotificationsResponse> => {
    const response = await api.get<NotificationsResponse>(
      '/applications/notifications'
    );

    return response.data;
  };
