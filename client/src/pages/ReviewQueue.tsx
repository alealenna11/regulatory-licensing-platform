
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  RefreshCw,
  ClipboardList,
  CheckCircle,
  AlertCircle,
  Eye,
  FileText,
  LogOut,
  Bell,
  Clock,
} from 'lucide-react';

import {
  getAllApplications,
  getOfficerNotifications,
  type NotificationRecord,
} from '../api/officerService';

import { logout } from '../api/authService';

interface Application {
  _id?: string;
  id?: string;
  applicationNumber: string;
  businessName: string;
  licenseType: string;
  status: string;
  createdAt?: string;
  submittedAt?: string;
}

function ReviewQueue() {
  const navigate = useNavigate();

  const [applications, setApplications] = useState<Application[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);

  const [loading, setLoading] = useState(true);
  const [notificationsLoading, setNotificationsLoading] = useState(true);

  const [error, setError] = useState('');
  const [notificationError, setNotificationError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('ALL');

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await getAllApplications();

      const records = Array.isArray(response.data)
        ? response.data
        : Array.isArray(response.data?.applications)
          ? response.data.applications
          : [];

      setApplications(records);
    } catch (err) {
      console.error('Failed to fetch applications:', err);
      setError(
        'Unable to load applications. Please check your connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchNotifications = async () => {
    try {
      setNotificationsLoading(true);
      setNotificationError('');

      const response = await getOfficerNotifications();

      setNotifications(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (err) {
      console.error('Failed to fetch Officer notifications:', err);
      setNotificationError('Unable to load recent activity.');
    } finally {
      setNotificationsLoading(false);
    }
  };

  const refreshQueue = () => {
    fetchApplications();
    fetchNotifications();
  };

  useEffect(() => {
    fetchApplications();
    fetchNotifications();
  }, []);

  const filteredApplications = useMemo(() => {
    return applications.filter((application) => {
      const matchesSearch =
        application.applicationNumber
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        application.businessName
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase());

      const matchesStatus =
        selectedStatus === 'ALL' ||
        application.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [applications, searchTerm, selectedStatus]);

  const newApplicationsCount = applications.filter(
    (app) => app.status === 'APPLICATION_RECEIVED'
  ).length;

  const resubmittedCount = applications.filter(
    (app) =>
      app.status === 'PRE_SITE_RESUBMITTED' ||
      app.status === 'POST_SITE_CLARIFICATION_RESUBMITTED'
  ).length;

  const underReviewCount = applications.filter(
    (app) => app.status === 'UNDER_REVIEW'
  ).length;

  const completedCount = applications.filter(
    (app) =>
      app.status === 'APPROVED' ||
      app.status === 'REJECTED'
  ).length;

  const getStatusLabel = (status: string) => {
    return status.replace(/_/g, ' ');
  };

  const getStatusStyle = (status: string) => {
    if (status === 'APPROVED') {
      return 'bg-green-100 text-green-700';
    }

    if (status === 'REJECTED') {
      return 'bg-red-100 text-red-700';
    }

    if (status === 'UNDER_REVIEW') {
      return 'bg-blue-100 text-blue-700';
    }

    if (
      status.includes('RESUBMISSION') ||
      status.includes('RESUBMITTED') ||
      status.includes('CLARIFICATION')
    ) {
      return 'bg-orange-100 text-orange-700';
    }

    return 'bg-gray-100 text-gray-700';
  };

  const formatNotificationDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return 'Date unavailable';
    }

    return parsedDate.toLocaleString();
  };

  const handleNotificationClick = (notification: NotificationRecord) => {
    if (!notification.applicationId) {
      return;
    }

    navigate(`/officer/applications/${notification.applicationId}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-gray-200 bg-white lg:block">
        <div className="border-b border-gray-200 px-6 py-6">
          <h1 className="text-2xl font-bold text-blue-900">Regula</h1>
          <p className="mt-1 text-xs text-gray-500">
            Licensing Management Portal
          </p>
        </div>

        <div className="px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Workspace
          </p>

          <div className="flex items-center gap-3 rounded-lg bg-blue-50 px-3 py-3 text-blue-800">
            <ClipboardList size={19} />
            <span className="text-sm font-semibold">Review Queue</span>
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-600 hover:bg-gray-50"
          >
            <FileText size={19} />
            Dashboard
          </button>
        </div>

        <div className="absolute bottom-0 w-full border-t border-gray-200 p-4">
          <div className="mb-4">
            <p className="text-sm font-semibold text-gray-800">
              Review Officer
            </p>
            <p className="text-xs text-gray-500">Officer Account</p>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
          >
            <LogOut size={17} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64">
        <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-5">
          <div>
            <p className="text-sm text-gray-500">
              Workspace / Review Queue
            </p>
            <h2 className="mt-1 text-xl font-bold text-gray-900">
              Officer Review Queue
            </h2>
          </div>

          <button
            onClick={refreshQueue}
            disabled={loading || notificationsLoading}
            className="flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={
                loading || notificationsLoading ? 'animate-spin' : ''
              }
            />
            Refresh
          </button>
        </header>

        <div className="p-6">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">
              Application Reviews
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Review submitted licensing applications and manage their
              assessment progress.
            </p>
          </div>

          {/* Statistics */}
          <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-5">
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">Total Applications</p>
                <ClipboardList className="text-blue-600" size={21} />
              </div>
              <p className="mt-3 text-3xl font-bold text-gray-900">
                {applications.length}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                All submitted applications
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">New Applications</p>
                <FileText className="text-orange-500" size={21} />
              </div>
              <p className="mt-3 text-3xl font-bold text-gray-900">
                {newApplicationsCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Awaiting initial assessment
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">Resubmitted</p>
                <RefreshCw className="text-purple-600" size={21} />
              </div>
              <p className="mt-3 text-3xl font-bold text-gray-900">
                {resubmittedCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Awaiting further assessment
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">Under Review</p>
                <AlertCircle className="text-blue-600" size={21} />
              </div>
              <p className="mt-3 text-3xl font-bold text-gray-900">
                {underReviewCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Currently being assessed
              </p>
            </div>

            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">Completed</p>
                <CheckCircle className="text-green-600" size={21} />
              </div>
              <p className="mt-3 text-3xl font-bold text-gray-900">
                {completedCount}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Approved or rejected
              </p>
            </div>
          </div>

          {/* Officer Activity Feed */}
          <section className="mb-8 overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-blue-50 p-2">
                  <Bell size={19} className="text-blue-700" />
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900">
                    Recent Activity
                  </h3>
                  <p className="mt-0.5 text-xs text-gray-500">
                    Operator application resubmissions
                  </p>
                </div>
              </div>

              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {notifications.length} activities
              </span>
            </div>

            {notificationError && (
              <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {notificationError}
                <button
                  onClick={fetchNotifications}
                  className="ml-2 font-semibold underline"
                >
                  Try again
                </button>
              </div>
            )}

            {notificationsLoading ? (
              <div className="p-8 text-center text-sm text-gray-500">
                Loading recent activity...
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell
                  size={30}
                  className="mx-auto text-gray-300"
                />
                <p className="mt-3 text-sm font-medium text-gray-700">
                  No recent activity
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Operator resubmissions will appear here when received.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="flex flex-col gap-3 px-5 py-4 transition hover:bg-gray-50 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="mt-1 rounded-full bg-orange-100 p-2">
                        <RefreshCw
                          size={16}
                          className="text-orange-700"
                        />
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900">
                          {notification.applicationNumber}
                        </p>

                        <p className="mt-1 text-sm text-gray-600">
                          {notification.message}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {notification.businessName}
                        </p>

                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-gray-400">
                          <span>
                            Submitted by {notification.performedBy}
                          </span>

                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} />
                            {formatNotificationDate(
                              notification.performedAt
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() =>
                        handleNotificationClick(notification)
                      }
                      disabled={!notification.applicationId}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-700 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Eye size={14} />
                      View Application
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Application Table */}
          <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="border-b border-gray-200 p-5">
              <h3 className="text-lg font-semibold text-gray-900">
                Submitted Applications
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Search and filter applications requiring assessment.
              </p>

              <div className="mt-5 flex flex-col gap-3 md:flex-row">
                <div className="relative flex-1">
                  <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                  />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search application number or business name..."
                    className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="APPLICATION_RECEIVED">
                    Application Received
                  </option>
                  <option value="UNDER_REVIEW">Under Review</option>
                  <option value="PENDING_PRE_SITE_RESUBMISSION">
                    Pending Pre-Site Resubmission
                  </option>
                  <option value="PRE_SITE_RESUBMITTED">
                    Pre-Site Resubmitted
                  </option>
                  <option value="APPROVED">Approved</option>
                  <option value="REJECTED">Rejected</option>
                </select>
              </div>
            </div>

            {error && (
              <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
                <button
                  onClick={fetchApplications}
                  className="ml-2 font-semibold underline"
                >
                  Try again
                </button>
              </div>
            )}

            {loading ? (
              <div className="p-12 text-center text-sm text-gray-500">
                Loading applications...
              </div>
            ) : filteredApplications.length === 0 ? (
              <div className="p-12 text-center">
                <ClipboardList
                  size={35}
                  className="mx-auto text-gray-300"
                />
                <p className="mt-3 font-medium text-gray-700">
                  No applications found
                </p>
                <p className="mt-1 text-sm text-gray-500">
                  Try changing your search or status filter.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                        Application
                      </th>
                      <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                        Business
                      </th>
                      <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                        Licence Type
                      </th>
                      <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                        Date Submitted
                      </th>
                      <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                        Status
                      </th>
                      <th className="px-5 py-4 text-xs font-semibold uppercase text-gray-500">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {filteredApplications.map((application) => (
                      <tr
                        key={
                          application._id ||
                          application.id ||
                          application.applicationNumber
                        }
                        className="hover:bg-gray-50"
                      >
                        <td className="whitespace-nowrap px-5 py-4">
                          <p className="text-sm font-semibold text-gray-900">
                            {application.applicationNumber}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-medium text-gray-800">
                            {application.businessName}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-gray-600">
                          {application.licenseType}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4 text-sm text-gray-600">
                          {application.submittedAt
                            ? new Date(
                                application.submittedAt
                              ).toLocaleDateString()
                            : application.createdAt
                              ? new Date(
                                  application.createdAt
                                ).toLocaleDateString()
                              : 'N/A'}
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                              application.status
                            )}`}
                          >
                            {getStatusLabel(application.status)}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-5 py-4">
                          <button
                            onClick={() =>
                              navigate(
                                `/officer/applications/${
                                  application._id || application.id
                                }`
                              )
                            }
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                          >
                            <Eye size={15} />
                            Review
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="border-t border-gray-200 px-5 py-4 text-xs text-gray-500">
              Showing {filteredApplications.length} of{' '}
              {applications.length} applications
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default ReviewQueue;
