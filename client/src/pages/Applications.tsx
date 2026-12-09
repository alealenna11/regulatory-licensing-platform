
import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  FileText,
  Plus,
  RefreshCw,
  Search,
  Eye,
  AlertCircle,
  Bell,
  Clock,
} from 'lucide-react';

import {
  getMyApplications,
  createApplication,
  getOperatorNotifications,
  type CreateApplicationData,
  type NotificationRecord,
} from '../api/applicationService';

interface ApplicationSection {
  sectionKey: string;
  title: string;
  responses: Record<string, unknown>;
  reviewStatus: 'PENDING' | 'ACCEPTED' | 'FLAGGED';
  flaggedFields: string[];
  officerFeedback?: string;
}

interface Application {
  id: string;
  applicationNumber: string;
  businessName: string;
  businessRegistrationNumber: string;
  businessAddress: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  licenseType: string;
  status: string;
  sections: ApplicationSection[];
  submittedAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface ApplicationsResponse {
  success: boolean;
  count: number;
  data: Application[];
}

function Applications() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Operator notification states
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [notificationError, setNotificationError] = useState('');

  // New application form states
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const [formData, setFormData] = useState<CreateApplicationData>({
    businessName: '',
    businessRegistrationNumber: '',
    businessAddress: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    licenseType: '',
  });

  // Fetch applications from backend
  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError('');

      const response: ApplicationsResponse = await getMyApplications();

      setApplications(response.data || []);
    } catch (err) {
      console.error('Failed to fetch applications:', err);
      setError('Unable to load applications. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Fetch notifications for the logged-in Operator
  const fetchNotifications = async () => {
    try {
      setNotificationsLoading(true);
      setNotificationError('');

      const response = await getOperatorNotifications();

      setNotifications(response.data || []);
    } catch (err) {
      console.error('Failed to fetch Operator notifications:', err);
      setNotificationError(
        'Unable to load recent activity. Please try again.'
      );
    } finally {
      setNotificationsLoading(false);
    }
  };

  // Refresh both applications and notifications
  const refreshPage = async () => {
    await Promise.all([
      fetchApplications(),
      fetchNotifications(),
    ]);
  };

  // Create a new application
  const handleCreateApplication = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setFormError('');
      setFormSuccess('');

      await createApplication(formData);

      setFormSuccess('Application submitted successfully!');

      setFormData({
        businessName: '',
        businessRegistrationNumber: '',
        businessAddress: '',
        contactName: '',
        contactEmail: '',
        contactPhone: '',
        licenseType: '',
      });

      await fetchApplications();
      setShowForm(false);
    } catch (err) {
      console.error('Failed to create application:', err);
      setFormError(
        'Unable to submit application. Please check your details and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    fetchApplications();
    fetchNotifications();
  }, []);

  // Search applications
  const filteredApplications = applications.filter((application) => {
    const search = searchTerm.toLowerCase();

    return (
      application.applicationNumber.toLowerCase().includes(search) ||
      application.businessName.toLowerCase().includes(search) ||
      application.licenseType.toLowerCase().includes(search)
    );
  });

  // Convert backend statuses into Operator-facing labels
  const getStatusLabel = (status: string): string => {
    const statusLabels: Record<string, string> = {
      APPLICATION_RECEIVED: 'Submitted',
      UNDER_REVIEW: 'Under Review',
      PENDING_PRE_SITE_RESUBMISSION: 'Pending Pre-Site Resubmission',
      PRE_SITE_RESUBMITTED: 'Pre-Site Resubmitted',
      SITE_VISIT_SCHEDULED: 'Pending Site Visit',
      SITE_VISIT_DONE: 'Pending Post-Site Clarification',
      AWAITING_POST_SITE_CLARIFICATION:
        'Awaiting Post-Site Clarification',
      PENDING_POST_SITE_RESUBMISSION:
        'Pending Post-Site Resubmission',
      POST_SITE_CLARIFICATION_RESUBMITTED:
        'Post-Site Resubmitted',
      PENDING_APPROVAL: 'Under Review',
      APPROVED: 'Approved',
      REJECTED: 'Rejected',
    };

    return statusLabels[status] || 'Status Unavailable';
  };

  // Status badge colours
  const getStatusStyle = (status: string): string => {
    switch (status) {
      case 'APPROVED':
        return 'bg-green-100 text-green-700';

      case 'REJECTED':
        return 'bg-red-100 text-red-700';

      case 'PENDING_PRE_SITE_RESUBMISSION':
      case 'PENDING_POST_SITE_RESUBMISSION':
      case 'AWAITING_POST_SITE_CLARIFICATION':
        return 'bg-orange-100 text-orange-700';

      case 'PRE_SITE_RESUBMITTED':
      case 'POST_SITE_CLARIFICATION_RESUBMITTED':
        return 'bg-blue-100 text-blue-700';

      case 'UNDER_REVIEW':
      case 'APPLICATION_RECEIVED':
        return 'bg-purple-100 text-purple-700';

      case 'SITE_VISIT_SCHEDULED':
      case 'SITE_VISIT_DONE':
      case 'PENDING_APPROVAL':
        return 'bg-gray-100 text-gray-700';

      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Page heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              My Applications
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Manage and track your licence applications.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowForm(true);
              setFormError('');
              setFormSuccess('');
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            New Application
          </button>
        </div>

        {/* Application summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Total Applications</p>
            <p className="mt-2 text-2xl font-bold text-gray-900">
              {applications.length}
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Under Review</p>
            <p className="mt-2 text-2xl font-bold text-blue-600">
              {
                applications.filter(
                  (application) =>
                    application.status === 'UNDER_REVIEW'
                ).length
              }
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-5">
            <p className="text-sm text-gray-500">Action Required</p>
            <p className="mt-2 text-2xl font-bold text-orange-600">
              {
                applications.filter((application) =>
  [
    'PENDING_PRE_SITE_RESUBMISSION',
    'PENDING_POST_SITE_RESUBMISSION',
  ].includes(application.status)
).length
              }
            </p>
          </div>
        </div>

        {/* Creation success message */}
        {formSuccess && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {formSuccess}
          </div>
        )}

        {/* New application form */}
        {showForm && (
          <div className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900">
                New Licence Application
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Enter your business and contact details to create an application.
              </p>
            </div>

            {formError && (
              <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateApplication}>
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Business Name
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.businessName}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        businessName: event.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                    placeholder="Enter registered business name"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Business Registration Number
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.businessRegistrationNumber}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        businessRegistrationNumber: event.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                    placeholder="e.g. 202699999A"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Business Address
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.businessAddress}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        businessAddress: event.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                    placeholder="Enter registered business address"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Contact Person
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.contactName}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        contactName: event.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                    placeholder="Enter contact person's name"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Contact Email
                  </label>
                  <input
                    required
                    type="email"
                    value={formData.contactEmail}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        contactEmail: event.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                    placeholder="name@example.com"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Contact Phone
                  </label>
                  <input
                    required
                    type="tel"
                    value={formData.contactPhone}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        contactPhone: event.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                    placeholder="Enter contact number"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-gray-700">
                    Licence Type
                  </label>
                  <input
                    required
                    type="text"
                    value={formData.licenseType}
                    onChange={(event) =>
                      setFormData({
                        ...formData,
                        licenseType: event.target.value,
                      })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500"
                    placeholder="e.g. Food Shop Licence"
                  />
                </div>

              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={submitting}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
                >
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Recent activity / Officer notifications */}
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="flex flex-col justify-between gap-3 border-b border-gray-200 p-5 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <Bell size={19} className="text-blue-600" />
                <h2 className="font-semibold text-gray-900">
                  Recent Activity
                </h2>
              </div>
              <p className="mt-1 text-sm text-gray-500">
                Updates and resubmission requests from licensing officers.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                {notifications.length} activities
              </span>

              <button
                type="button"
                onClick={fetchNotifications}
                disabled={notificationsLoading}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                title="Refresh notifications"
              >
                <RefreshCw
                  size={15}
                  className={notificationsLoading ? 'animate-spin' : ''}
                />
                Refresh
              </button>
            </div>
          </div>

          {notificationsLoading ? (
            <div className="p-10 text-center text-sm text-gray-500">
              Loading recent activity...
            </div>
          ) : notificationError ? (
            <div className="flex flex-col items-center gap-3 p-10 text-center">
              <AlertCircle size={26} className="text-red-500" />
              <p className="text-sm text-red-600">
                {notificationError}
              </p>
              <button
                type="button"
                onClick={fetchNotifications}
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                Try again
              </button>
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center gap-3 p-10 text-center">
              <Bell size={30} className="text-gray-300" />
              <p className="font-medium text-gray-700">
                No recent activity
              </p>
              <p className="text-sm text-gray-500">
                Officer updates and resubmission requests will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className="flex flex-col gap-4 p-5 transition-colors hover:bg-gray-50 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="flex min-w-0 gap-3">
                    <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-50">
                      <Bell size={17} className="text-orange-600" />
                    </div>

                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-blue-600">
                        {notification.applicationNumber}
                      </p>

                      <p className="mt-1 text-sm text-gray-800">
                        {notification.message}
                      </p>

                      <p className="mt-1 text-sm text-gray-600">
                        {notification.businessName}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
                        <span>
                          From {notification.performedBy}
                        </span>

                        <span className="inline-flex items-center gap-1">
                          <Clock size={13} />
                          {new Date(
                            notification.performedAt
                          ).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="shrink-0 sm:pt-1">
                    {notification.applicationId ? (
                      <button
                        type="button"
                        onClick={() =>
                          navigate(
                            `/applications/${notification.applicationId}`
                          )
                        }
                        className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800"
                      >
                        <Eye size={15} />
                        View Application
                      </button>
                    ) : (
                      <span className="text-xs text-gray-400">
                        Application unavailable
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Application records */}
        <div className="rounded-xl border border-gray-200 bg-white">

          <div className="flex flex-col justify-between gap-4 border-b border-gray-200 p-5 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-gray-900">
                Application Records
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                View and track your submitted applications.
              </p>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Search applications..."
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="button"
                onClick={refreshPage}
                className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50"
                title="Refresh applications and notifications"
              >
                <RefreshCw size={18} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="p-12 text-center text-sm text-gray-500">
              Loading applications...
            </div>
          ) : error ? (
            <div className="flex flex-col items-center gap-3 p-12 text-center">
              <AlertCircle size={28} className="text-red-500" />
              <p className="text-sm text-red-600">{error}</p>
              <button
                type="button"
                onClick={fetchApplications}
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                Try again
              </button>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="flex flex-col items-center gap-3 p-12 text-center">
              <FileText size={36} className="text-gray-300" />
              <p className="font-medium text-gray-700">
                No applications found
              </p>
              <p className="text-sm text-gray-500">
                {searchTerm
                  ? 'Try another search term.'
                  : 'Your submitted applications will appear here.'}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-medium">
                      Application Number
                    </th>
                    <th className="px-5 py-4 font-medium">
                      Business Name
                    </th>
                    <th className="px-5 py-4 font-medium">
                      Licence Type
                    </th>
                    <th className="px-5 py-4 font-medium">
                      Status
                    </th>
                    <th className="px-5 py-4 font-medium">
                      Submitted
                    </th>
                    <th className="px-5 py-4 font-medium">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {filteredApplications.map((application) => (
                    <tr
                      key={application.id}
                      className="hover:bg-gray-50"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-medium text-blue-600">
                        {application.applicationNumber}
                      </td>

                      <td className="px-5 py-4 text-gray-800">
                        {application.businessName}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {application.licenseType}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(
                            application.status
                          )}`}
                        >
                          {getStatusLabel(application.status)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                        {application.submittedAt
                          ? new Date(
                              application.submittedAt
                            ).toLocaleDateString()
                          : 'Not submitted'}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(`/applications/${application.id}`)
                          }
                          className="inline-flex items-center gap-1 font-medium text-blue-600 hover:text-blue-800"
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-gray-200 px-5 py-4 text-xs text-gray-500">
            Showing {filteredApplications.length} of {applications.length}{' '}
            applications
          </div>
        </div>
      </div>
    </div>
  );
}

export default Applications;
